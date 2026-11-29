# Form_autofill (Formwise Autofill)

A Chrome/Edge Manifest V3 browser extension for smart, profile-driven form autofill. It combines **AI-powered field mapping** (Groq, OpenAI, or Google Gemini using your own API key) with a **local rule-based fallback** so you can fill standard web forms, SPAs, and Google Forms in one click.

## What It Does

- **One-click form scanning & filling**: Detects standard HTML inputs (`input`, `textarea`, `select`), `contenteditable` fields, and ARIA-based custom widgets (`textbox`, `combobox`, `listbox`, `radio`, `checkbox`, `switch`, Google Forms `[data-params]`).
- **AI-powered inference**: Uses your saved profile and resume text to infer exact values for non-standard or ambiguously labeled fields (e.g., mapping `"Engineering branch"` to your major, `"Contact no"` to your phone, or picking the closest `<select>` option).
- **Multi-provider support**: Choose between **Groq** (`qwen/qwen3.8-27b`), **OpenAI** (`gpt-4o-mini`), or **Google Gemini** (`gemini-2.0-flash`) in the extension settings.
- **Offline / local fallback**: If no API key is configured or the AI request fails, it falls back to local rule-based matching (`FIELD_RULES` + `customMappings`) directly in the browser.
- **Token & cost tracking**: Displays input/output token counts and estimated cost in the popup after each AI fill.
- **Local-first storage**: Your profile, resume, and API key are stored locally in `chrome.storage.local` — no intermediate backend server is used.

## How It Works

1. **Profile & Settings (`options.html` / `options.js`)**
   - You save your personal details, education, links, skills, resume text, preferred AI provider, and API key in `chrome.storage.local`.
2. **Form Scanning (`content.js`)**
   - When you click **Autofill this form** in the popup (`popup.js`), `content.js` scans the active tab for visible, enabled form controls and extracts context (labels, `aria-label`, `aria-labelledby`, `placeholder`, `autocomplete`, `name`/`id`, nearby headings, and dropdown options).
3. **AI Mapping (`background.js`)**
   - `popup.js` sends the scanned field metadata and your local profile to the MV3 service worker (`background.js`), which calls your selected AI provider's API directly with your API key and returns structured JSON mappings (`fieldId`, `value`, `confidence`, `reason`).
4. **Filling & Visual Feedback (`content.js`)**
   - `content.js` populates the matched fields, dispatches input/change events so frameworks (React, Angular, Google Forms) register the values, and highlights filled fields by confidence.
   - If the AI step fails or no API key is set, `popup.js` automatically falls back to local rule-based matching (`FILL_FORM`).

## Setup & Usage

1. Clone or download this repository.
2. Open `chrome://extensions` (or `edge://extensions`) in your browser.
3. Enable **Developer mode**.
4. Click **Load unpacked** and select this folder.
5. Open the **Formwise** extension popup and click **Edit profile** to configure your details, select an AI provider (Groq, OpenAI, or Gemini), and enter your own API key.
6. Navigate to any form and click **Autofill this form**.

> **Note on API Keys:** Never commit API keys to version control. Your API key is entered in the extension's Options page and stored only in your browser's `chrome.storage.local`.

## Project Structure

- `manifest.json` — Chrome/Edge Manifest V3 configuration.
- `popup.html`, `popup.css`, `popup.js` — Extension popup UI, orchestration, fallback handling, and token usage display.
- `options.html`, `options.css`, `options.js` — Profile editor and AI provider / API key settings.
- `content.js` — DOM form scanner, label extractor, local rule-based matcher, and field filler.
- `background.js` — MV3 service worker handling direct API calls to Groq, OpenAI, and Gemini.
