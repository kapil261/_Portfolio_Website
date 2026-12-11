export const EMAIL = 'kapilgoel2606@gmail.com';
export const GITHUB = 'https://github.com/kapil261';
export const LINKEDIN = 'https://www.linkedin.com/in/kapil-goel-796a96343/';

export const navLinks = [
  { label: 'About', id: 'about' },
  { label: 'Experience', id: 'experience' },
  { label: 'Projects', id: 'projects' },
  { label: 'Skills', id: 'skills' },
  { label: 'Learning', id: 'learning' },
  { label: 'Contact', id: 'contact' },
];

export const heroRoles = [
  'SDE Intern @ ShopDeck',
  'Frontend Lead of OHARA',
  'AWS Certified Developer',
  'Applied AI Builder',
];

export const orbitInner = ['React', 'Node.js', 'TypeScript', 'AWS'];
export const orbitOuter = ['PostgreSQL', 'FastAPI', 'Docker', 'MongoDB', 'Airflow', 'BigQuery'];

export const stats = [
  { value: 90, suffix: '+', label: 'Production commits at ShopDeck' },
  { value: 2, suffix: '', label: 'Industry internships' },
  { value: 8, suffix: '', label: 'Certifications' },
  { value: 1, suffix: '', label: 'Research paper presented' },
];

export const marquee = [
  'React', 'TypeScript', 'Node.js', 'Express', 'Next.js', 'PostgreSQL', 'MongoDB', 'Prisma',
  'AWS SQS', 'Apache Airflow', 'BigQuery', 'FastAPI', 'LangChain', 'Docker', 'GitHub Actions',
  'Redux', 'Tailwind CSS', 'Redis', 'Razorpay', 'PWA',
];

export const experience = [
  {
    company: 'ShopDeck',
    place: 'Bengaluru · On-site',
    role: 'Software Development Engineer Intern',
    period: 'Oct 2026 — Present',
    current: true,
    points: [
      '90+ commits across 11 backend, frontend and data services, each through PR review, lint and a staging release.',
      'Built the US seller data platform: Meta & Google Ads data via AWS SQS, Airflow DAGs into BigQuery, Slack alerts on failure.',
      'Shipped a bulk CSV upload for logistics with row-level validation, plus change logs for product dimension updates.',
      'Built a React + Redux creatives review page for the operations team.',
      'Wrote a Razorpay webhook that refunds onboarding fees and notifies sellers on WhatsApp.',
    ],
    tags: ['TypeScript', 'Node.js', 'AWS SQS', 'Airflow', 'BigQuery', 'React', 'Redux', 'Razorpay'],
  },
  {
    company: 'ANNAM.AI & Vicharanashala Lab',
    place: 'Virtual · Part-time',
    role: 'MERN Stack Development Intern',
    period: 'May 2026 — Jul 2026',
    current: false,
    points: [
      'Built a custom role-based access control system with JWT and Express middleware that isolated admin routes.',
      'Fixed state-sync issues in a high-traffic MERN app by restructuring Redux and REST endpoints, cutting data-fetch latency by ~15%.',
      'Mentored by Dr. Sudarshan Iyengar and Dr. Pushpendra P. Singh.',
    ],
    tags: ['MongoDB', 'Express', 'React', 'Node.js', 'JWT', 'RBAC', 'Redux'],
  },
];

export const projects = [
  {
    title: 'OHARA',
    subtitle: 'Where Every Memory Matters',
    tag: 'AI · HealthTech · PWA',
    badge: 'Major project · SIH26003',
    description:
      'An AI-powered, voice-first and offline-capable care companion for elders with dementia in North East India, with apps for elders, families, health workers and admins, in Assamese, Hindi and English.',
    highlights: [
      'Led the frontend: 4 role-based apps, design system, analysis dashboard, admin console and project website',
      'Elo adaptive difficulty and personal-baseline decline detection',
      'Offline-first PWA with an IndexedDB outbox and offline voices',
      '185 automated tests across backend and AI service',
    ],
    stack: ['React', 'TypeScript', 'Tailwind', 'Node.js', 'PostgreSQL', 'Prisma', 'FastAPI', 'Docker'],
    url: 'https://github.com/kapil261/OHARA',
    accent: '#00ff88',
  },
  {
    title: 'IRIS v2.0',
    subtitle: 'Intelligent RAG-Based Chatbot',
    tag: 'AI · RAG · MERN',
    badge: 'Jun 2026 — Present',
    description:
      'A full-stack MERN conversational AI assistant for pair programming and document grounding that answers from your own documents with source citations.',
    highlights: [
      'Local RAG pipeline on vector embeddings, ~60% lower infrastructure cost',
      'Real-time streaming responses, ~40% lower latency',
      'Llama 3.3 70B with source citations',
      'JWT + bcrypt auth for concurrent sessions',
    ],
    stack: ['MongoDB', 'Express', 'React', 'Node.js', 'LangChain', 'Llama 3.3 70B'],
    url: 'https://github.com/kapil261/IRIS',
    accent: '#38bdf8',
  },
  {
    title: 'MilkoSense',
    subtitle: 'AI-Assisted Milk Quality Testing',
    tag: 'AI · IoT · Research',
    badge: 'Paper at NSSAFE-2025',
    description:
      'A portable, multi-sensor system that analyses milk quality and detects adulteration for safer, faster dairy testing.',
    highlights: [
      'Built the React dashboard that shows sensor metrics in real time',
      'Co-authored the research paper presented with IIT Ropar CPS Lab',
    ],
    stack: ['React', 'AI/ML', 'IoT Sensors', 'Node.js'],
    url: 'https://github.com/kapil261',
    accent: '#facc15',
  },
];

export const moreProjects = [
  { name: 'Vastarloo', url: 'https://github.com/kapil261/Vastarloo' },
  { name: 'Moodify', url: 'https://github.com/kapil261/moodify' },
  { name: 'DeskFlow', url: 'https://github.com/kapil261/deskflow-support' },
  { name: '.Mento', url: 'https://mento-hk4d.vercel.app/' },
];

export const skillGroups = [
  { title: 'Languages', icon: '⌨️', items: ['JavaScript', 'TypeScript', 'Python', 'C++'] },
  { title: 'Frontend', icon: '🎨', items: ['React', 'Next.js', 'Redux', 'Zustand', 'TanStack Query', 'Tailwind CSS', 'shadcn/ui', 'PWA'] },
  { title: 'Backend', icon: '⚙️', items: ['Node.js', 'Express', 'REST APIs', 'Zod', 'Microservices', 'Webhooks', 'node-cron'] },
  { title: 'Databases', icon: '🗄️', items: ['PostgreSQL', 'MongoDB', 'Prisma', 'Sequelize', 'Redis', 'IndexedDB'] },
  { title: 'Cloud & Data', icon: '☁️', items: ['AWS SQS', 'Apache Airflow', 'BigQuery', 'Google Cloud', 'Render', 'Vercel'] },
  { title: 'AI / ML', icon: '🧠', items: ['FastAPI', 'RAG', 'LangChain', 'LLMs', 'Elo rating', 'EWMA', 'z-score detection'] },
  { title: 'DevOps & Testing', icon: '🚀', items: ['Git', 'Docker', 'GitHub Actions', 'Vitest', 'Playwright', 'pytest'] },
  { title: 'Security', icon: '🔐', items: ['JWT', 'RBAC', 'bcrypt', 'OTP sign-in'] },
];

export const learnings = [
  { icon: '🧩', title: 'Microservices in production', text: 'Splitting work across services and connecting them with SQS queues and webhooks.' },
  { icon: '📊', title: 'Data pipelines', text: 'Airflow DAGs, BigQuery tables, backfilling history and alerting when a run fails.' },
  { icon: '💳', title: 'Payments', text: 'Payment webhooks and seller refunds with Razorpay, plus WhatsApp template messages.' },
  { icon: '📴', title: 'Offline-first PWAs', text: 'Service workers, an IndexedDB outbox and syncing when the network returns.' },
  { icon: '🔍', title: 'Explainable AI', text: 'Elo ratings, personal baselines and z-scores that families can understand.' },
  { icon: '🤖', title: 'RAG & LLMs', text: 'Embeddings, retrieval and grounded answers with citations.' },
  { icon: '♿', title: 'Accessible design', text: 'Large text, big touch targets, voice-first screens and regional languages.' },
  { icon: '🔁', title: 'Engineering process', text: 'Feature branches, PR reviews, lint, staging releases and E2E test reports.' },
];

export const certifications = [
  { icon: '☁️', name: 'AWS Certified AI Practitioner', issuer: 'Amazon Web Services', note: 'Jun 2026' },
  { icon: '☁️', name: 'AWS Certified Developer — Associate', issuer: 'Amazon Web Services', note: 'Jun 2026' },
  { icon: '🟩', name: 'Building LLM Applications With Prompt Engineering', issuer: 'NVIDIA', note: 'Certificate of Competency' },
  { icon: '🤖', name: '5-Day AI Agents Intensive', issuer: 'Kaggle × Google', note: 'Completed' },
  { icon: '🌐', name: 'Computing Foundations', issuer: 'Google Cloud Career Launchpad', note: 'Aug 2025' },
  { icon: '📐', name: 'Machine Learning Onramp', issuer: 'MathWorks', note: 'Score: 100%' },
  { icon: '🗄️', name: 'Database Management Systems', issuer: 'NPTEL', note: 'Score: 73%' },
  { icon: '🎓', name: 'Object-Oriented Programming', issuer: 'NPTEL', note: 'Score: 81%' },
];

export const achievements = [
  { icon: '📄', title: 'Research paper — MilkoSense', text: 'Presented at NSSAFE-2025 with IIT Ropar CPS Lab, AITR Indore.' },
  { icon: '🏁', title: 'BGI Hackathon 2026', text: 'Vision 2047 | Viksit Bharat, national level, 600+ teams.' },
  { icon: '💡', title: 'Smart India Hackathon', text: 'Participant; OHARA is built on problem SIH26003.' },
  { icon: '🏆', title: "Chairman's Award", text: 'Acropolis Institute of Technology and Research.' },
];

export const education = [
  {
    year: '2023 — 2027',
    degree: 'B.Tech in Computer Science & IT (CSIT)',
    school: 'Acropolis Institute of Technology and Research (AITR), Indore · RGPV Bhopal',
    score: 'Average: 76%',
  },
  { year: '2022', degree: 'Higher Secondary (HSC)', school: 'Nav Bharat Senior Secondary School, Indore', score: 'Score: 87%' },
  { year: '2020', degree: 'Secondary (SSC)', school: 'Nav Bharat Senior Secondary School, Indore', score: 'Score: 93%' },
];
