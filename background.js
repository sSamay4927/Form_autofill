async function callAI(provider, apiKey, prompt) {
  if (provider === 'gemini') {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: { text: 'You are a precise form-filling assistant. You receive a user profile/resume and a list of form fields. Return the exact value to fill for each field. Always respond with valid JSON only, no markdown fences.' } },
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json' }
      })
    });
    if (!response.ok) throw new Error(`Gemini API Error: ${await response.text()}`);
    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    return {
      parsed: JSON.parse(text),
      tokens: {
        input: data.usageMetadata?.promptTokenCount || 0,
        output: data.usageMetadata?.candidatesTokenCount || 0,
        total: data.usageMetadata?.totalTokenCount || 0
      }
    };
  }

  // OpenAI / Groq (OpenAI-compatible)
  const url = provider === 'groq' ? 'https://api.groq.com/openai/v1/chat/completions' : 'https://api.openai.com/v1/chat/completions';
  const model = provider === 'groq' ? 'qwen/qwen3.8-27b' : 'gpt-4o-mini';

  const requestBody = {
    model: model,
    temperature: 0,
    messages: [
      { role: 'system', content: 'You are a precise form-filling assistant. You receive a user profile/resume and a list of form fields. Return the exact value to fill for each field. Always respond with valid JSON only, no markdown fences.' },
      { role: 'user', content: prompt }
    ]
  };

  let response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ ...requestBody, response_format: { type: 'json_object' } })
  });

  // Fallback for models that don't support response_format
  if (response.status === 400) {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify(requestBody)
    });
  }

  if (!response.ok) throw new Error(`${provider} API Error: ${await response.text()}`);
  const data = await response.json();
  let text = data.choices[0].message.content.trim();
  if (text.startsWith('```json')) text = text.replace(/```json\n?/, '').replace(/\n?```$/, '');
  
  return {
    parsed: JSON.parse(text),
    tokens: {
      input: data.usage?.prompt_tokens || 0,
      output: data.usage?.completion_tokens || 0,
      total: data.usage?.total_tokens || 0
    }
  };
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'AI_FILL') {
    (async () => {
      try {
        const { aiProvider, apiKey } = message;
        if (!apiKey) throw new Error('NO_API_KEY');

        const profileSummary = Object.entries(message.profile || {})
          .filter(([, v]) => v != null && v !== '')
          .map(([k, v]) => `${k}: ${String(v).slice(0, 2000)}`)
          .join('\n');

        const prompt = `You are an intelligent form-filling assistant. The user wants to autofill a web form.

Below is the user's COMPLETE profile and resume. Use ALL of this information to fill the form fields.

=== USER PROFILE & RESUME ===
${profileSummary}
=== END PROFILE ===

For each form field below, determine the EXACT value to type or select. Rules:
1. For text/email/tel/url inputs: return the exact string to type.
2. For <select> dropdowns: return the EXACT text of the best matching option from the options list.
3. For radio/checkbox fields: return the value or label text that should be selected.
4. If the answer can be INFERRED from the resume, compute/extract it.
5. If a field absolutely cannot be answered from the available data, omit it entirely.
6. Be aggressive about matching. "Engineering branch" = major. "Contact no" = phone. "10th %" = class 10 percentage. "Institute" = college/university. "Portfolio" = website.
7. For dropdown fields, pick the closest matching option even if it's not a perfect match.

Return ONLY valid JSON in this exact shape:
{"mappings":[{"fieldId":"string","value":"exact value to fill","confidence":0.0-1.0,"reason":"short explanation"}]}

=== FORM FIELDS ===
${JSON.stringify(message.fields, null, 2)}`;

        const { parsed, tokens } = await callAI(aiProvider, apiKey, prompt);
        
        const filteredMappings = Array.isArray(parsed.mappings) ? parsed.mappings.filter(m => Number(m.confidence) >= 0.50) : [];
        
        sendResponse({ ok: true, mappings: filteredMappings, tokens });
      } catch (error) {
        sendResponse({ ok: false, error: error.message });
      }
    })();
    return true; // Keep message channel open for async response
  }
  return false;
});