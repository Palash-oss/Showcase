export interface SocialLink {
  id: 'github' | 'linkedin' | 'codolio' | 'portfolio' | 'email' | 'phone';
  label: string;
  handle: string;
  href: string;
  external: boolean;
  copyValue?: string;
}

export interface ProjectLink {
  label: string;
  href: string;
  kind: 'github' | 'live';
}

export interface Project {
  id: 'vidya' | 'github-bot' | 'codebase-xray';
  title: string;
  subtitle: string;
  tagline: string;
  accent: string;
  category: string;
  stack: string[];
  link: ProjectLink;
  metrics: { label: string; value: string }[];
  highlights: string[];
}

export interface SkillGroup {
  id: 'languages' | 'genai' | 'fullstack' | 'tools';
  label: string;
  tag: string;
  description: string;
  items: string[];
}

export interface Certification {
  id: string;
  title: string;
  issuer: string;
  date: string;
  category: 'Hackathon' | 'Cloud' | 'Database' | 'Backend';
  badge: string;
}

export const PROFILE = {
  name: 'Palash Pathare',
  firstName: 'Palash',
  lastName: 'Pathare',
  role: 'Full-Stack & Generative AI Developer',
  phone: '+91 9819891287',
  phoneHref: 'tel:+919819891287',
  email: 'palashpathare@gmail.com',
  emailHref: 'mailto:palashpathare@gmail.com',
  resumePath: '/Palash_Pathare_Resume.pdf',
  githubAvatar: 'https://avatars.githubusercontent.com/u/130579303?v=4',
  editorialLead:
    'Computer Engineering builder turning complex RAG pipelines, event automation, and static AST intelligence into fast, reliable software.',
  education: {
    institution: 'Fr. Conceicao Rodrigues College of Engineering',
    degree: 'B.E. Computer Engineering',
    cgpa: 8.4,
    cgpaScale: 10,
    period: '2023 – 2027',
  },
} as const;

export const SOCIAL_LINKS: SocialLink[] = [
  {
    id: 'github',
    label: 'GitHub',
    handle: '@Palash-oss',
    href: 'https://github.com/Palash-oss',
    external: true,
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    handle: 'palash-pathare',
    href: 'https://www.linkedin.com/in/palash-pathare-53260b28a',
    external: true,
  },
  {
    id: 'codolio',
    label: 'Codolio',
    handle: 'profile/Omega',
    href: 'https://codolio.com/profile/Omega',
    external: true,
  },
  {
    id: 'portfolio',
    label: 'Portfolio v1',
    handle: 'portfolio-five-gamma-63.vercel.app',
    href: 'https://portfolio-five-gamma-63.vercel.app/',
    external: true,
  },
  {
    id: 'email',
    label: 'Email',
    handle: 'palashpathare@gmail.com',
    href: 'mailto:palashpathare@gmail.com',
    external: false,
    copyValue: 'palashpathare@gmail.com',
  },
  {
    id: 'phone',
    label: 'Phone',
    handle: '+91 9819891287',
    href: 'tel:+919819891287',
    external: false,
    copyValue: '+91 9819891287',
  },
];

export const PROJECTS: Project[] = [
  {
    id: 'vidya',
    title: 'Vidya',
    subtitle: 'AI Academic Ecosystem',
    tagline:
      'Adaptive CBSE tutor retrieving across 50,000+ indexed docs with zero-downtime LLM failover and handwritten OCR grading.',
    accent: '#dc2626',
    category: 'Generative AI / Education Systems',
    stack: ['Python', 'LangChain', 'Pinecone', 'FastAPI', 'React', 'Firebase'],
    link: {
      label: 'Explore GitHub',
      href: 'https://github.com/flashrod/ACADEMIC-CHATBOT',
      kind: 'github',
    },
    metrics: [
      { label: 'Vector Corpus', value: '50,000+ Docs' },
      { label: 'LLM Failover', value: 'Gemini ↔ Groq' },
      { label: 'Mastery Engine', value: 'COMPASS KG' },
    ],
    highlights: [
      'Automated Gemini ↔ Groq failover retrieving from 50,000+ indexed CBSE documents.',
      'COMPASS knowledge-graph engine sequencing personalized student mastery paths and grading.',
      'PaddleOCR handwriting recognition paired with Firebase RBAC student & parent views.',
    ],
  },
  {
    id: 'github-bot',
    title: 'GitHub Automation Bot',
    subtitle: 'Event-Driven Repository Engine',
    tagline:
      'Zero-duplicate GitHub webhook automation with OAuth repo provisioning, signature guards, Slack alerts, and retry sweeps.',
    accent: '#dc2626',
    category: 'Full-Stack / DevOps Automation',
    stack: ['Next.js', 'Auth.js', 'Prisma', 'PostgreSQL', 'Octokit', 'Slack API'],
    link: {
      label: 'Launch Live App',
      href: 'https://github-event-b3z3.vercel.app/',
      kind: 'live',
    },
    metrics: [
      { label: 'Onboarding', value: 'GitHub OAuth' },
      { label: 'Event Guard', value: 'HMAC + ID Check' },
      { label: 'Recovery', value: 'Auto Retry Sweep' },
    ],
    highlights: [
      'GitHub OAuth repository-connect flow automatically provisioning webhooks per repository.',
      'HMAC signature verification and delivery-ID idempotency preventing duplicate or forged events.',
      'Rule-driven labels, PR comments, Slack alerts, action history, and failed-job retry sweeps.',
    ],
  },
  {
    id: 'codebase-xray',
    title: 'Codebase X-Ray',
    subtitle: 'AST Static Architecture Analyzer',
    tagline:
      'Turns unfamiliar codebases into live layer diagrams, blast-radius simulations, Mermaid docs, and circular-dependency PR blockers.',
    accent: '#dc2626',
    category: 'Developer Tooling / Static Analysis',
    stack: ['React', 'Node.js', 'Express'],
    link: {
      label: 'Launch Live Analyzer',
      href: 'https://codebase-eight-murex.vercel.app/',
      kind: 'live',
    },
    metrics: [
      { label: 'Parser Engine', value: 'AST Static Graph' },
      { label: 'CI Guard', value: 'Cycle PR Blocker' },
      { label: 'Docs Export', value: '1-Click Mermaid' },
    ],
    highlights: [
      'AST parser mapping local repos or GitHub URLs into architecture diagrams and layer boundaries.',
      'Refactoring simulator predicting broken imports plus one-click fixes for missing env vars.',
      'One-click Mermaid.js documentation export and GitHub Actions check blocking circular imports.',
    ],
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'languages',
    label: 'Languages',
    tag: 'CORE',
    description: 'Systems, scripting, query, and frontend languages.',
    items: ['C', 'C++', 'Python', 'JavaScript', 'HTML', 'CSS', 'SQL'],
  },
  {
    id: 'genai',
    label: 'Generative AI & ML',
    tag: 'INTELLIGENCE',
    description: 'Production retrieval pipelines, model failover, embeddings, and agents.',
    items: [
      'LangChain',
      'Retrieval-Augmented Generation (RAG)',
      'LLM APIs (Gemini, Groq)',
      'Prompt Engineering',
      'Natural Language Processing (NLP)',
      'PyTorch',
      'Hugging Face',
      'Pinecone',
      'Vector Search',
      'Agentic AI',
    ],
  },
  {
    id: 'fullstack',
    label: 'Full-Stack Web',
    tag: 'APPLICATION',
    description: 'Typed data models, real-time APIs, and modern interactive frontends.',
    items: [
      'React',
      'Next.js',
      'Node.js',
      'Express',
      'FastAPI',
      'REST APIs',
      'Tailwind CSS',
      'MongoDB',
      'PostgreSQL',
      'Prisma',
      'Firebase',
    ],
  },
  {
    id: 'tools',
    label: 'Infrastructure & Tooling',
    tag: 'PIPELINES',
    description: 'CI/CD checks, containers, OAuth security, and event ingestion.',
    items: [
      'Git',
      'GitHub',
      'GitHub Actions',
      'CI/CD',
      'Docker',
      'Vercel',
      'Streamlit',
      'OAuth',
      'Webhooks',
      'VS Code',
    ],
  },
];

export const CERTIFICATIONS: Certification[] = [
  {
    id: 'bit-n-build',
    title: 'Finalist, Bit N Build Hackathon',
    issuer: 'Bit N Build',
    date: '2025',
    category: 'Hackathon',
    badge: 'FINALIST',
  },
  {
    id: 'gcp-launchpad',
    title: 'Google Cloud Career Launchpad – Cloud Engineer Track',
    issuer: 'Google Cloud',
    date: 'Mar 2026',
    category: 'Cloud',
    badge: 'GCP TRACK',
  },
  {
    id: 'aws-architecting',
    title: 'AWS Academy Graduate – Cloud Architecting',
    issuer: 'AWS Academy',
    date: 'Apr 2026',
    category: 'Cloud',
    badge: 'AWS GRADUATE',
  },
  {
    id: 'hackerrank-sql',
    title: 'SQL (Basic and Intermediate)',
    issuer: 'HackerRank',
    date: '2025',
    category: 'Database',
    badge: 'VERIFIED SQL',
  },
  {
    id: 'simplilearn-spring',
    title: 'Introduction to Java Spring Framework',
    issuer: 'Simplilearn',
    date: '2025',
    category: 'Backend',
    badge: 'SPRING CORE',
  },
];
