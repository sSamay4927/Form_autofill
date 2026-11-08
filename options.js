const form = document.querySelector('#profile-form');
const saved = document.querySelector('#saved');
const DEFAULT_PROFILE = {
  firstName: 'Samay',
  lastName: 'Shankar Dubey',
  fullName: 'Samay Shankar Dubey',
  email: 'samaydubey232@gmail.com',
  phone: '+91-8318003764',
  phoneSecondary: '+91-9140158118',
  country: 'India',
  homeCity: 'Lucknow',
  homeState: 'Uttar Pradesh',
  website: 'https://portfoliosamay.vercel.app/',
  linkedin: 'https://www.linkedin.com/in/samay-dubey-356376352/',
  github: 'https://github.com/sSamay4927',
  codeforces: 'https://codeforces.com/profile/shadow_striker_9',
  leetcode: 'https://leetcode.com/u/sSamay/',
  degree: 'B.Tech in Computer Science',
  university: 'Indian Institute of Information Technology, Nagpur',
  college: 'IIIT Nagpur',
  collegeStartYear: '2023',
  enrollmentDate: 'August 2023',
  currentYear: '4th year',
  currentlyAttending: 'Yes',
  graduationYear: 'Present',
  class10Year: '2021',
  class12Year: '2023',
  class10Percentage: '96.4',
  class12Percentage: '89.8',
  cgpa: '7.2 / 10',
  major: 'Computer Science',
  skills: 'C++, Python, JavaScript (ES6+), TypeScript, React.js, Next.js, Tailwind CSS, Node.js, Express.js, Django, REST APIs, MongoDB, PostgreSQL, MySQL, AWS, Vercel, Git, GitHub, Linux',
  resume: `Personal Information
Name: Samay Shankar Dubey
Email: [samaydubey232@gmail.com](mailto:samaydubey232@gmail.com)
Phone: +91-8318003764
Portfolio: [https://portfoliosamay.vercel.app/](https://portfoliosamay.vercel.app/)
GitHub: [https://github.com/sSamay4927](https://github.com/sSamay4927)
LinkedIn: [https://www.linkedin.com/in/samay-dubey-356376352/](https://www.linkedin.com/in/samay-dubey-356376352/)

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
GitHub: [https://github.com/sSamay4927/FitQuest](https://github.com/sSamay4927/FitQuest)
Tech Stack: MongoDB, Express.js, React 18, Node.js, Socket.IO, Stripe, MediaPipe, Cloudinary, Redux Toolkit
Designed and built a full-stack MERN fitness platform with 10 Mongoose models including User, Workout, WorkoutLog, MealLog, Challenge, League, and more, with 200+ REST API endpoints secured using Helmet, CORS, and express-rate-limit middleware.
Implemented JWT authentication with HTTP-only refresh tokens, bcrypt password hashing, and a Nodemailer password-reset flow; integrated Cloudinary and Multer for scalable media uploads.
Built a Socket.IO real-time layer across 4 namespaces with JWT-authenticated middleware, enabling live leaderboard pushes at sub-80ms latency and synchronized community feeds.
Integrated a MediaPipe pose-analysis engine for real-time AI-powered workout form feedback.

GRAPHY — Interactive Graph Algorithm Visualizer
GitHub: [https://github.com/sSamay4927/GRAPHY](https://github.com/sSamay4927/GRAPHY)
Tech Stack: React 18, Node.js, Express.js, D3.js, HTML Canvas, GSAP, Framer Motion
Implemented graph algorithms including BFS, DFS, Dijkstra, Floyd-Warshall, Cycle Detection, and Connected Components using a custom Min-Heap Priority Queue, achieving O((V+E) log V) complexity with 120+ recorded execution traces.
Architected a high-performance Canvas renderer with a decoupled requestAnimationFrame loop and D3 force simulation, delivering sub-16ms frame updates synchronized with GSAP and Framer Motion animations.

CogniDoc — Multi-Agent Document Intelligence & Querying Platform
GitHub: [https://github.com/sSamay4927/CogniDoc](https://github.com/sSamay4927/CogniDoc)
Tech Stack: TypeScript, Express.js, React 19, PostgreSQL, pgvector, Redis, BullMQ, Drizzle ORM, Vercel AI SDK, Agentic AI System
Architected a TypeScript monorepo using npm Workspaces with an Express.js API, BullMQ/Redis background worker, and React 19 client, running a nine-step ingestion pipeline over PostgreSQL + pgvector with JWT-enforced multi-tenant row-level isolation.
Built an adaptive LLM extraction engine using Google Gemini 2.5 Flash with Zod-constrained schema generation via the Vercel AI SDK, routing documents between full-context and RAG-based extraction strategies by token count to reliably process 100+ page files.
Designed a multi-agent query router covering Text-to-SQL, RAG, and Hybrid approaches, combining HNSW vector search with PostgreSQL full-text search through Reciprocal Rank Fusion, delivering cited natural-language answers over structured and unstructured document data.

Achievements
Codeforces: Specialist — Rating: 1553, 570+ problems solved Profile: [https://codeforces.com/profile/shadow_striker_9](https://codeforces.com/profile/shadow_striker_9)
LeetCode: Knight — Rating: 1858, 290+ problems solved Profile: [https://leetcode.com/u/sSamay/](https://leetcode.com/u/sSamay/)
ICPC Online Prelims: Secured Rank 738 nationwide as part of a 3-member team in the ICPC Online Qualifier round.

Coursework
Data Structures & Algorithms, Operating Systems, Database Management Systems, Computer Networks, Object-Oriented Programming, Software Engineering`,
  aiProvider: 'groq',
  apiKey: ''
};

async function loadProfile() {
  const data = await chrome.storage.local.get(['profile', 'aiProvider', 'apiKey']);
  const profile = data.profile || {};
  const mergedProfile = { ...DEFAULT_PROFILE, ...profile };
  
  for (const input of form.elements) {
    if (!input.name) continue;
    if (input.name === 'aiProvider') input.value = data.aiProvider || DEFAULT_PROFILE.aiProvider;
    else if (input.name === 'apiKey') input.value = data.apiKey || '';
    else input.value = mergedProfile[input.name] || '';
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(form).entries());
  const { aiProvider, apiKey, ...profile } = values;
  
  await chrome.storage.local.set({ profile, aiProvider, apiKey });
  
  saved.textContent = 'Saved locally';
  setTimeout(() => { saved.textContent = ''; }, 2200);
});

loadProfile();
