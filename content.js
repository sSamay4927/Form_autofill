const FIELD_RULES = {
  firstName: ['first name', 'firstname', 'given name', 'forename'],
  lastName: ['last name', 'lastname', 'family name', 'surname'],
  fullName: ['full name', 'your name', 'name'],
  email: ['email', 'e-mail', 'mail'],
  phone: ['phone', 'mobile', 'telephone', 'tel', 'contact no', 'contact number', 'phone no', 'phone number'],
  phoneSecondary: ['alternate phone', 'alternative phone', 'secondary phone', 'second phone', 'additional phone', 'alternate contact no', 'alternate contact number'],
  company: ['company', 'organization', 'employer'],
  college: ['college', 'institute', 'university'],
  jobTitle: ['job title', 'title', 'role', 'position'],
  address: ['address', 'street', 'address line'],
  city: ['city', 'town'],
  homeCity: ['home city', 'hometown', 'permanent city'],
  state: ['state', 'province', 'region'],
  homeState: ['home state', 'permanent state'],
  zip: ['zip', 'postal code', 'postcode'],
  country: ['country'],
  website: ['website', 'site', 'url', 'portfolio'],
  linkedin: ['linkedin'],
  github: ['github'],
  codeforces: ['codeforces', 'code forces'],
  leetcode: ['leetcode', 'leet code'],
  degree: ['degree', 'qualification', 'program'],
  university: ['university', 'college', 'institute', 'school'],
  major: ['major', 'branch', 'stream', 'field of study', 'specialization', 'course', 'engineering branch', 'discipline'],
  collegeStartYear: ['college start year', 'start year', 'enrollment year'],
  enrollmentDate: ['enrollment date', 'date started', 'start date'],
  currentYear: ['current year', 'year of study', 'academic year'],
  currentlyAttending: ['currently attending', 'currently enrolled', 'enrollment status'],
  graduationYear: ['graduation year', 'graduation date', 'passing year', 'year of graduation'],
  class10Year: ['class 10 year', '10th year', 'secondary passing year'],
  class12Year: ['class 12 year', '12th year', 'higher secondary passing year'],
  class10Percentage: ['class 10 percentage', '10th percentage', '10th marks', 'class x percentage', 'secondary marks', 'secondary percentage', '10th class percentage', 'high school percentage'],
  class12Percentage: ['class 12 percentage', '12th percentage', '12th marks', 'class xii percentage', 'higher secondary marks', 'higher secondary percentage', '12th class percentage', 'intermediate percentage'],
  cgpa: ['cgpa', 'gpa', 'grade point'],
  skills: ['skills', 'technical skills', 'technologies'],
  resume: ['resume', 'cv', 'cover letter']
};

function normalize(value) {
  return value.toLowerCase().replace(/[_.-]+/g, ' ').replace(/\s+/g, ' ').trim();
}

// ── Comprehensive field detection ──────────────────────────────────────────
// Finds ALL interactive form elements including custom widgets used by
// Google Forms, Typeform, Microsoft Forms, Notion, React, Angular, etc.
function fields() {
  const FIELD_SELECTORS = [
    // Standard HTML form elements
    'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="reset"]):not([type="image"]):not([type="file"])',
    'textarea',
    'select',
    // ARIA role-based widgets (Google Forms, custom frameworks)
    '[role="textbox"]',
    '[role="combobox"]',
    '[role="listbox"]',
    '[role="spinbutton"]',
    '[role="slider"]',
    '[role="radio"]',
    '[role="checkbox"]',
    '[role="switch"]',
    // Contenteditable elements (some forms use these as inputs)
    '[contenteditable="true"]',
    '[contenteditable=""]',
    // Google Forms specific: date/time inputs inside data-params containers
    '[data-params] input[type="date"]',
    '[data-params] input[type="time"]',
  ];

  const seen = new Set();
  const results = [];

  for (const el of document.querySelectorAll(FIELD_SELECTORS.join(', '))) {
    // Skip disabled / aria-hidden
    if (el.disabled) continue;
    if (el.getAttribute('aria-disabled') === 'true') continue;
    if (el.getAttribute('aria-hidden') === 'true') continue;
    if (el.type === 'submit' || el.type === 'button' || el.type === 'reset') continue;

    // Skip invisible elements (0×0 size)
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) continue;

    // Skip elements inside a [role="listbox"] that are [role="option"] — those are options, not fields
    if (el.getAttribute('role') === 'option') continue;

    // Skip contenteditable elements that are inside an already-detected input
    // (e.g. rich text editors where the contenteditable is the input itself)
    if (el.getAttribute('contenteditable') && el.closest('input, textarea, select, [role="textbox"]') && el.closest('input, textarea, select, [role="textbox"]') !== el) continue;

    // Deduplicate by DOM node
    if (seen.has(el)) continue;
    seen.add(el);

    // For [role="listbox"], don't also include child [role="option"] elements
    if (el.getAttribute('role') === 'listbox') {
      for (const opt of el.querySelectorAll('[role="option"]')) seen.add(opt);
    }

    results.push(el);
  }

  return results;
}

// ── Label extraction ───────────────────────────────────────────────────────
// Aggressively extracts the question/label text for any kind of form field.
// Handles: <label for>, parent <label>, aria-label, aria-labelledby,
// aria-describedby, placeholder, [role="heading"] in ancestor listitem,
// Google Forms [data-params], nearby text by DOM traversal.
function fieldText(field) {
  const parts = [];

  // 1. autocomplete attribute
  const ac = field.getAttribute('autocomplete');
  if (ac && ac !== 'off' && ac !== 'on') parts.push(ac);

  // 2. name & id (useful for dev-named fields)
  if (field.name) parts.push(field.name);
  if (field.id) parts.push(field.id);

  // 3. aria-label (Google Forms sets this reliably on inputs)
  const ariaLabel = field.getAttribute('aria-label');
  if (ariaLabel) parts.push(ariaLabel);

  // 4. placeholder
  if (field.placeholder) parts.push(field.placeholder);

  // 5. <label for="id"> association
  if (field.id) {
    const label = document.querySelector(`label[for="${CSS.escape(field.id)}"]`);
    if (label) parts.push(label.textContent);
  }

  // 6. Parent <label> wrapping the field
  const parentLabel = field.closest('label');
  if (parentLabel) parts.push(parentLabel.textContent);

  // 7. aria-labelledby
  const labelledBy = field.getAttribute('aria-labelledby');
  if (labelledBy) {
    const text = labelledBy.split(' ')
      .map(id => document.getElementById(id)?.textContent)
      .filter(Boolean).join(' ');
    if (text) parts.push(text);
  }

  // 8. aria-describedby (sometimes contains the question text)
  const describedBy = field.getAttribute('aria-describedby');
  if (describedBy) {
    const text = describedBy.split(' ')
      .map(id => document.getElementById(id)?.textContent)
      .filter(Boolean).join(' ');
    if (text) parts.push(text);
  }

  // 9. Google Forms: [role="heading"] inside ancestor [role="listitem"]
  const listItem = field.closest('[role="listitem"]');
  if (listItem) {
    const heading = listItem.querySelector('[role="heading"]');
    if (heading) parts.push(heading.textContent);
    // Also grab description text if present
    const desc = listItem.querySelector('[role="heading"] + div');
    if (desc && desc.textContent.trim().length < 200) parts.push(desc.textContent);
  }

  // 10. Google Forms: [data-params] on ancestor — contains encoded question text
  const paramsEl = field.closest('[data-params]');
  if (paramsEl) {
    try {
      const raw = paramsEl.getAttribute('data-params');
      // data-params is a JS array literal like: %.@.[123,"Question text",...
      const match = raw.match(/,"([^"]{2,})"/);
      if (match) parts.push(match[1]);
    } catch { /* ignore parse failures */ }
  }

  // 11. Walk up DOM to find nearby text (general fallback)
  if (parts.length <= 2) {
    // Try previous sibling
    let prev = field.previousElementSibling;
    if (prev && !['INPUT', 'TEXTAREA', 'SELECT'].includes(prev.tagName)) {
      const text = prev.textContent?.trim();
      if (text && text.length < 200) parts.push(text);
    }
    // Try parent's previous sibling
    if (field.parentElement?.previousElementSibling) {
      const text = field.parentElement.previousElementSibling.textContent?.trim();
      if (text && text.length < 200) parts.push(text);
    }
    // Try grandparent's previous sibling (deeply nested fields)
    if (field.parentElement?.parentElement?.previousElementSibling) {
      const text = field.parentElement.parentElement.previousElementSibling.textContent?.trim();
      if (text && text.length < 200) parts.push(text);
    }
    // Walk up to find the closest container with a heading or strong/b tag
    let container = field.parentElement;
    for (let i = 0; i < 5 && container; i++) {
      const heading = container.querySelector('h1, h2, h3, h4, h5, h6, strong, b, [class*="label"], [class*="title"], [class*="question"]');
      if (heading && !heading.querySelector('input, textarea, select')) {
        const text = heading.textContent?.trim();
        if (text && text.length < 200) { parts.push(text); break; }
      }
      container = container.parentElement;
    }
  }

  // 12. title attribute
  if (field.title) parts.push(field.title);

  return normalize(parts.filter(Boolean).join(' '));
}

// ── Field metadata for AI ──────────────────────────────────────────────────
function fieldMetadata(field, index) {
  let type = field.type || field.tagName?.toLowerCase() || 'unknown';
  const role = field.getAttribute('role');
  if (role) type = role;
  if (field.getAttribute('contenteditable')) type = 'contenteditable';

  // Extract options for any kind of dropdown/listbox
  let options = [];
  if (field.tagName?.toLowerCase() === 'select') {
    options = [...field.options].map(opt => opt.text).slice(0, 50);
  } else if (role === 'listbox') {
    options = [...field.querySelectorAll('[role="option"]')]
      .map(opt => opt.textContent?.trim() || opt.getAttribute('data-value') || '')
      .filter(Boolean).slice(0, 50);
  } else if (role === 'combobox') {
    // Combobox may control a separate listbox via aria-controls
    const controlsId = field.getAttribute('aria-controls') || field.getAttribute('aria-owns');
    if (controlsId) {
      const listbox = document.getElementById(controlsId);
      if (listbox) {
        options = [...listbox.querySelectorAll('[role="option"], option, li')]
          .map(opt => opt.textContent?.trim() || '')
          .filter(Boolean).slice(0, 50);
      }
    }
  } else if (role === 'radio' || role === 'checkbox') {
    // For radios/checkboxes, collect all sibling options in the same group
    const group = field.closest('[role="radiogroup"], [role="group"], fieldset');
    if (group) {
      options = [...group.querySelectorAll(`[role="${role}"]`)]
        .map(opt => {
          const label = opt.getAttribute('aria-label') || opt.textContent?.trim() || opt.getAttribute('data-value') || '';
          return label;
        })
        .filter(Boolean).slice(0, 50);
    }
  }

  return {
    id: fieldIdentifier(field, index),
    label: fieldText(field),
    type: type,
    options: options
  };
}

function fieldIdentifier(field, index) {
  return field.id || field.getAttribute('data-item-id') || `${field.name || field.getAttribute('role') || 'field'}-${index}`;
}

// ── Local keyword recognition (offline fallback) ──────────────────────────
function recognize(field) {
  const text = fieldText(field);
  const autocomplete = normalize(field.getAttribute('autocomplete') || '');
  const autocompleteMap = {
    'given name': 'firstName', 'family name': 'lastName', name: 'fullName', email: 'email',
    tel: 'phone', organization: 'company', 'street address': 'address',
    'address level2': 'city', 'address level1': 'state', 'postal code': 'zip', 'country name': 'country'
  };
  if (autocompleteMap[autocomplete]) return { key: autocompleteMap[autocomplete], score: 1 };
  let best = { key: null, score: 0 };
  for (const [key, terms] of Object.entries(FIELD_RULES)) {
    for (const term of terms) {
      const normalizedTerm = normalize(term);
      const score = text === normalizedTerm ? 1 : text.includes(normalizedTerm) ? 0.75 : 0;
      if (score > best.score) best = { key, score };
    }
  }
  if (field.type === 'email') best = { key: 'email', score: 1 };
  if (field.type === 'tel') best = { key: 'phone', score: 1 };
  return best;
}

// ── setValue: handles standard, contenteditable, and custom widgets ────────
function setValue(field, value) {
  if (!value) return;
  const role = field.getAttribute('role');

  // Radio / Checkbox
  const isRadioCheckbox = field.type === 'radio' || field.type === 'checkbox' || role === 'radio' || role === 'checkbox' || role === 'switch';
  if (isRadioCheckbox) {
    const valLower = String(value).trim().toLowerCase();
    const fieldValLower = String(field.value || field.getAttribute('data-value') || '').trim().toLowerCase();
    const labelText = (
      field.getAttribute('aria-label') ||
      field.labels?.[0]?.textContent ||
      field.parentElement?.textContent ||
      field.textContent || ''
    ).trim().toLowerCase();

    if (fieldValLower === valLower || labelText === valLower || labelText.includes(valLower) || valLower.includes(labelText)) {
      if (field.tagName === 'INPUT') field.checked = true;
      else field.click();
      field.dispatchEvent(new Event('input', { bubbles: true }));
      field.dispatchEvent(new Event('change', { bubbles: true }));
    }
    return;
  }

  // Standard <select>
  if (field.tagName === 'SELECT') {
    const valLower = String(value).trim().toLowerCase();
    const option = Array.from(field.options).find(opt => {
      const optVal = opt.value.toLowerCase();
      const optText = opt.text.toLowerCase();
      return optVal === valLower || optText === valLower || optText.includes(valLower) || valLower.includes(optText);
    });
    if (option) field.value = option.value;
    else field.value = value;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
    return;
  }

  // ARIA listbox (Google Forms dropdown, custom dropdowns)
  if (role === 'listbox') {
    const valLower = String(value).trim().toLowerCase();
    const options = field.querySelectorAll('[role="option"]');
    for (const opt of options) {
      const optText = (opt.textContent || opt.getAttribute('data-value') || '').trim().toLowerCase();
      if (optText === valLower || optText.includes(valLower) || valLower.includes(optText)) {
        opt.click();
        opt.setAttribute('aria-selected', 'true');
        field.dispatchEvent(new Event('change', { bubbles: true }));
        return;
      }
    }
    // If no option matched, try clicking the listbox to open it first, then select
    field.click();
    setTimeout(() => {
      const openOptions = field.querySelectorAll('[role="option"]');
      for (const opt of openOptions) {
        const optText = (opt.textContent || '').trim().toLowerCase();
        if (optText.includes(valLower) || valLower.includes(optText)) {
          opt.click();
          return;
        }
      }
    }, 300);
    return;
  }

  // ARIA combobox
  if (role === 'combobox') {
    field.focus();
    const nativeSet = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
    if (nativeSet && field.tagName === 'INPUT') nativeSet.call(field, value);
    else if (field.tagName === 'INPUT') field.value = value;
    else field.textContent = value;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
    return;
  }

  // Contenteditable elements
  if (field.getAttribute('contenteditable') === 'true' || field.getAttribute('contenteditable') === '') {
    field.focus();
    field.textContent = value;
    field.dispatchEvent(new InputEvent('input', { bubbles: true, data: value, inputType: 'insertText' }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
    return;
  }

  // Standard input / textarea — use native setter to work with React/Angular/Vue
  let setter;
  if (field.tagName === 'INPUT') {
    setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
  } else if (field.tagName === 'TEXTAREA') {
    setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set;
  }

  if (setter) setter.call(field, value);
  else field.value = value;

  field.dispatchEvent(new Event('input', { bubbles: true }));
  field.dispatchEvent(new Event('change', { bubbles: true }));
  // React 16+ uses a synthetic event system; also fire a native InputEvent
  field.dispatchEvent(new InputEvent('input', { bubbles: true, data: value, inputType: 'insertText' }));
}

// ── Form filling (local keyword matching — offline fallback) ──────────────
function fillForm(profile, customMappings = []) {
  let filled = 0;
  const uncertain = [];
  const filledIds = new Set();
  const formFields = fields();
  for (const field of formFields) {
    const match = recognize(field);
    if (!match.key || !profile[match.key]) continue;
    setValue(field, profile[match.key]);
    filledIds.add(fieldIdentifier(field, formFields.indexOf(field)));
    field.style.outline = match.score < 0.75 ? '2px solid #e0a458' : '2px solid #61c3a5';
    if (match.score < 0.75) uncertain.push(match.key);
    filled++;
  }
  const customFilled = applyMappings(profile, customMappings, filledIds);
  return { filled: filled + customFilled, total: formFields.length, uncertain: [...new Set(uncertain)] };
}

function applyMappings(profile, mappings, alreadyFilled = new Set()) {
  let filled = 0;
  const mapped = new Map(mappings.map((mapping) => [mapping.fieldId, mapping]));
  fields().forEach((field, index) => {
    const fieldId = fieldIdentifier(field, index);
    const mapping = mapped.get(fieldId);
    if (!mapping || alreadyFilled.has(fieldId)) return;

    let valueToFill = null;
    if (mapping.profileKey === 'custom' && mapping.suggestedValue) {
      valueToFill = mapping.suggestedValue;
    } else if (profile[mapping.profileKey]) {
      valueToFill = profile[mapping.profileKey];
    }

    if (!valueToFill) return;

    setValue(field, valueToFill);
    field.style.outline = '2px solid #e0a458';
    filled++;
  });
  return filled;
}

// ── Message handlers ──────────────────────────────────────────────────────
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'FILL_FORM') sendResponse(fillForm(message.profile, message.customMappings));
  if (message.type === 'SCAN_FORM') {
    sendResponse({ fields: fields().map((field, index) => ({ ...fieldMetadata(field, index), key: recognize(field).key, score: recognize(field).score })) });
  }
  if (message.type === 'APPLY_MAPPINGS') sendResponse({ filled: applyMappings(message.profile, message.mappings) });

  if (message.type === 'SCAN_ALL_FIELDS') {
    const allFields = fields().map((field, index) => fieldMetadata(field, index));
    sendResponse({ fields: allFields });
  }

  if (message.type === 'AI_FILL_FORM') {
    const mappings = message.mappings || [];
    const formFields = fields();
    const idMap = new Map();
    formFields.forEach((field, index) => idMap.set(fieldIdentifier(field, index), { field, index }));

    let filled = 0;
    let highConf = 0;
    let inferred = 0;
    for (const mapping of mappings) {
      const entry = idMap.get(mapping.fieldId);
      if (!entry) continue;
      setValue(entry.field, mapping.value);
      const conf = Number(mapping.confidence) || 0;
      if (conf >= 0.85) {
        entry.field.style.outline = '2px solid #61c3a5';
        highConf++;
      } else {
        entry.field.style.outline = '2px solid #e0a458';
        inferred++;
      }
      filled++;
    }
    sendResponse({ filled, total: formFields.length, highConf, inferred });
  }

  return true;
});
