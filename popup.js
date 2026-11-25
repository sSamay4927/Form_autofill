const status = document.querySelector('#status');
const suggestions = document.querySelector('#suggestions');
const tokenInfo = document.querySelector('#token-info');
const DEFAULT_PROFILE = {
  firstName: 'Samay', fullName: 'Samay Shankar Dubey', lastName: 'Shankar Dubey',
  email: 'samaydubey232@gmail.com', phone: '+91-8318003764', phoneSecondary: '+91-9140158118',
  country: 'India', homeCity: 'Lucknow', homeState: 'Uttar Pradesh',
  website: 'https://portfoliosamay.vercel.app/', linkedin: 'https://www.linkedin.com/in/samay-dubey-356376352/',
  github: 'https://github.com/sSamay4927', codeforces: 'https://codeforces.com/profile/shadow_striker_9',
  leetcode: 'https://leetcode.com/u/sSamay/', degree: 'B.Tech in Computer Science', college: 'IIIT Nagpur',
  university: 'Indian Institute of Information Technology, Nagpur', collegeStartYear: '2023',
  enrollmentDate: 'August 2023', currentYear: '4th year', currentlyAttending: 'Yes', graduationYear: 'Present',
  class10Year: '2021', class12Year: '2023', class10Percentage: '96.4', class12Percentage: '89.8', cgpa: '7.2 / 10',
  major: 'Computer Science',
  skills: 'C++, Python, JavaScript (ES6+), TypeScript, React.js, Next.js, Tailwind CSS, Node.js, Express.js, Django, REST APIs, MongoDB, PostgreSQL, MySQL, AWS, Vercel, Git, GitHub, Linux',
  resume: `Personal Information
Name: Samay Shankar Dubey
Email: samaydubey232@gmail.com
Phone: +91-8318003764
Portfolio: https://portfoliosamay.vercel.app/
GitHub: https://github.com/sSamay4927
LinkedIn: https://www.linkedin.com/in/samay-dubey-356376352/

Education
Indian Institute of Information Technology, Nagpur B.Tech in Computer Science
2023 – Present
CGPA: 7.2 / 10
Kendriya Vidyalaya, Gomti Nagar, Lucknow 2020 – 2023
Class XII: 89.8%
Class X: 96.4%

Skills
Languages: C++, Python, JavaScript (ES6+), TypeScript
Frontend: React.js, Next.js, Tailwind CSS, Framer Motion, GSAP, D3.js, Redux Toolkit
Backend: Node.js, Express.js, Django, REST APIs, JWT, Socket.IO
Databases: MongoDB (Mongoose), PostgreSQL, MySQL
DevOps & Tools: AWS, Vercel, Git, GitHub, Postman, Vite, Linux

Projects
FIT QUEST — Gamified Full-Stack Fitness Platform
GitHub: https://github.com/sSamay4927/FitQuest
Tech Stack: MongoDB, Express.js, React 18, Node.js, Socket.IO, Stripe, MediaPipe, Cloudinary, Redux Toolkit
Designed and built a full-stack MERN fitness platform with 10 Mongoose models including User, Workout, WorkoutLog, MealLog, Challenge, League, and more, with 200+ REST API endpoints secured using Helmet, CORS, and express-rate-limit middleware.
Implemented JWT authentication with HTTP-only refresh tokens, bcrypt password hashing, and a Nodemailer password-reset flow; integrated Cloudinary and Multer for scalable media uploads.
Built a Socket.IO real-time layer across 4 namespaces with JWT-authenticated middleware, enabling live leaderboard pushes at sub-80ms latency and synchronized community feeds.
Integrated a MediaPipe pose-analysis engine for real-time AI-powered workout form feedback.

GRAPHY — Interactive Graph Algorithm Visualizer
GitHub: https://github.com/sSamay4927/GRAPHY
Tech Stack: React 18, Node.js, Express.js, D3.js, HTML Canvas, GSAP, Framer Motion
Implemented graph algorithms including BFS, DFS, Dijkstra, Floyd-Warshall, Cycle Detection, and Connected Components using a custom Min-Heap Priority Queue, achieving O((V+E) log V) complexity with 120+ recorded execution traces.
Architected a high-performance Canvas renderer with a decoupled requestAnimationFrame loop and D3 force simulation, delivering sub-16ms frame updates synchronized with GSAP and Framer Motion animations.

CogniDoc — Multi-Agent Document Intelligence & Querying Platform
GitHub: https://github.com/sSamay4927/CogniDoc
Tech Stack: TypeScript, Express.js, React 19, PostgreSQL, pgvector, Redis, BullMQ, Drizzle ORM, Vercel AI SDK, Agentic AI System
Architected a TypeScript monorepo using npm Workspaces with an Express.js API, BullMQ/Redis background worker, and React 19 client, running a nine-step ingestion pipeline over PostgreSQL + pgvector with JWT-enforced multi-tenant row-level isolation.
Built an adaptive LLM extraction engine using Google Gemini 2.5 Flash with Zod-constrained schema generation via the Vercel AI SDK, routing documents between full-context and RAG-based extraction strategies by token count to reliably process 100+ page files.
Designed a multi-agent query router covering Text-to-SQL, RAG, and Hybrid approaches, combining HNSW vector search with PostgreSQL full-text search through Reciprocal Rank Fusion, delivering cited natural-language answers over structured and unstructured document data.

Achievements
Codeforces: Specialist — Rating: 1553, 570+ problems solved Profile: https://codeforces.com/profile/shadow_striker_9
LeetCode: Knight — Rating: 1858, 290+ problems solved Profile: https://leetcode.com/u/sSamay/
ICPC Online Prelims: Secured Rank 738 nationwide as part of a 3-member team in the ICPC Online Qualifier round.

Coursework
Data Structures & Algorithms, Operating Systems, Database Management Systems, Computer Networks, Object-Oriented Programming, Software Engineering`
};

// Cost per 1M tokens (gpt-4o-mini defaults)
const TOKEN_COST_INPUT = 0.15;   // $ per 1M input tokens
const TOKEN_COST_OUTPUT = 0.60;  // $ per 1M output tokens

function estimateCost(tokens) {
  if (!tokens || !tokens.input) return null;
  const inputCost = (tokens.input / 1_000_000) * TOKEN_COST_INPUT;
  const outputCost = (tokens.output / 1_000_000) * TOKEN_COST_OUTPUT;
  return { inputCost, outputCost, totalCost: inputCost + outputCost, ...tokens };
}

function showTokenInfo(tokens) {
  const cost = estimateCost(tokens);
  if (!cost) { tokenInfo.hidden = true; return; }
  const totalFormatted = cost.totalCost < 0.01 ? `<$0.01` : `$${cost.totalCost.toFixed(4)}`;
  tokenInfo.hidden = false;
  tokenInfo.innerHTML = `<small>⚡ ${cost.total} tokens (${cost.input} in · ${cost.output} out) · ${totalFormatted}</small>`;
}

async function aiFillFlow(tab, mergedProfile) {
  status.textContent = 'Scanning form fields...';
  tokenInfo.hidden = true;

  // Step 1: Scan all fields — retry for dynamically loaded forms (Google Forms, SPAs)
  let fields = [];
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const scan = await chrome.tabs.sendMessage(tab.id, { type: 'SCAN_ALL_FIELDS' });
      fields = scan.fields || [];
    } catch {
      // Content script not injected — inject it dynamically
      await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['content.js'] });
      const scan = await chrome.tabs.sendMessage(tab.id, { type: 'SCAN_ALL_FIELDS' });
      fields = scan.fields || [];
    }
    if (fields.length > 0) break;
    status.textContent = `Waiting for form to load... (attempt ${attempt + 2}/3)`;
    await new Promise(r => setTimeout(r, 1500));
  }

  if (fields.length === 0) {
    status.textContent = 'No fillable fields found on this page';
    return false;
  }


  status.textContent = `Sending ${fields.length} fields to AI...`;

  // Step 2: Get the AI Provider and API Key
  const { aiProvider = 'groq', apiKey = '' } = await chrome.storage.local.get(['aiProvider', 'apiKey']);

  // Step 3: Send to AI via background script
  const response = await chrome.runtime.sendMessage({
    type: 'AI_FILL',
    aiProvider,
    apiKey,
    fields,
    profile: mergedProfile
  });

  if (!response.ok) {
    if (response.error === 'NO_API_KEY') throw new Error('Please configure your API key in settings');
    throw new Error(response.error || 'AI service failed');
  }
  if (!response.mappings || response.mappings.length === 0) throw new Error('No mappings returned');

  // Step 4: Fill the form with AI results
  const result = await chrome.tabs.sendMessage(tab.id, {
    type: 'AI_FILL_FORM',
    mappings: response.mappings
  });

  // Step 5: Show results
  const parts = [`${result.filled} of ${result.total} field${result.total === 1 ? '' : 's'} filled`];
  if (result.highConf > 0) parts.push(`${result.highConf} confident`);
  if (result.inferred > 0) parts.push(`${result.inferred} inferred`);
  status.textContent = parts.join(' · ');

  // Step 6: Show token cost
  if (response.tokens) showTokenInfo(response.tokens);

  return true;
}

async function localFillFallback(tab, mergedProfile) {
  const { customMappings = [] } = await chrome.storage.local.get('customMappings');
  const result = await chrome.tabs.sendMessage(tab.id, { type: 'FILL_FORM', profile: mergedProfile, customMappings });
  status.textContent = result.filled
    ? `⚠ Offline mode: ${result.filled} of ${result.total} field${result.total === 1 ? '' : 's'} filled (basic matching)`
    : `No matching fields (${result.total} scanned)`;
  if (result.uncertain?.length) status.textContent += ' · review amber fields';
  tokenInfo.hidden = true;
}

document.querySelector('#fill').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const { profile = {} } = await chrome.storage.local.get('profile');
  const mergedProfile = { ...DEFAULT_PROFILE, ...profile };

  try {
    const aiSuccess = await aiFillFlow(tab, mergedProfile);
    if (!aiSuccess) {
      await localFillFallback(tab, mergedProfile);
    }
  } catch (error) {
    console.warn('AI fill failed, falling back to local:', error.message);
    try {
      status.textContent = '⚠ AI unavailable, using basic matching...';
      await localFillFallback(tab, mergedProfile);
    } catch {
      status.textContent = 'This page cannot be autofilled';
    }
  }
});

document.querySelector('#settings').addEventListener('click', () => chrome.runtime.openOptionsPage());
