export interface StatItem {
  value: string;
  numericTarget?: number;
  suffix?: string;
  label: string;
}

export interface SkillGroup {
  number: string;
  title: string;
  skills: string[];
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  period: string;
  highlights: string[];
}

export type ProjectVisualType =
  | 'healthpulse'
  | 'carbonvault'
  | 'gdpr'
  | 'youtube'
  | 'kochi';

export interface ProjectItem {
  id: string;
  number: string;
  name: string;
  subtitle: string;
  description: string;
  technologies: string[];
  features: string[];
  visualType: ProjectVisualType;
  githubUrl: string;
  repoKeywords: string[];
  liveUrl?: string;
}

export interface AchievementItem {
  number: string;
  title: string;
  context: string;
  detail: string;
}

export interface PublicationItem {
  number: string;
  title: string;
  venue: string;
  type: string;
  citationNote: string;
}

export interface LabItem {
  title: string;
  focus: string;
  description: string;
  href: string;
}

export const SITE_META = {
  edition: 'VOL. 01 / ED. 26',
  leftRail: 'AI ENGINEERING // NO. 24',
  rightRail: 'EDITORIAL PORTFOLIO SYSTEM // 2026 // ALL RIGHTS RESERVED',
  totalPages: '07',
  resumePath: '/resume.pdf',
  assets: {
    aiCore: '/assets/ai-core.png',
    robot: '/assets/robot.png',
    brain: '/assets/brain.png',
  },
};

export const PROFILE = {
  firstName: 'VAIBHAV',
  lastName: 'SONI',
  fullName: 'Vaibhav Soni',
  role: 'AI/ML & GENERATIVE AI ENGINEER',
  heroParagraph:
    'Building intelligent systems. Turning ideas into AI-powered solutions. I build AI agents, RAG systems and real-world machine learning applications.',
  pullQuote:
    'Designing intelligent systems where rigorous machine learning, retrieval reasoning, and clean engineering converge into practical software.',
  email: 'vaibhavsoni2004v@gmail.com',
  githubUsername: 'vaibhav200-4',
  links: {
    email: 'mailto:vaibhavsoni2004v@gmail.com',
    github: 'https://github.com/vaibhav200-4',
    linkedin: 'https://www.linkedin.com/in/vaibhav-soni-999816274/',
    kaggle: 'https://www.kaggle.com/vaibhavsoni11121',
  },
  education: [
    { label: 'Degree', value: 'B.Tech in Computer Science (Data Science)' },
    { label: 'Institution', value: 'IES IPS Academy, Indore' },
    { label: 'Duration', value: '2023 – Present' },
    { label: 'Academic Standing', value: 'CGPA 9.0' },
  ],
  interests: [
    'Artificial Intelligence',
    'Machine Learning',
    'Generative AI',
    'AI Agents',
    'Large Language Models',
    'Data Science',
  ],
};

export const STATS: StatItem[] = [
  {
    value: '3',
    numericTarget: 3,
    label: 'Professional Internships',
  },
  {
    value: '5+',
    numericTarget: 5,
    suffix: '+',
    label: 'National-Level Hackathons',
  },
  {
    value: 'SIH 2025',
    label: 'Finalist',
  },
  {
    value: '2',
    numericTarget: 2,
    label: 'Research Publications',
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    number: '01',
    title: 'Languages',
    skills: ['Python', 'C', 'C++', 'SQL'],
  },
  {
    number: '02',
    title: 'AI / ML',
    skills: [
      'Machine Learning',
      'Deep Learning',
      'NLP',
      'Transformers',
      'Computer Vision',
    ],
  },
  {
    number: '03',
    title: 'Generative AI',
    skills: [
      'LLMs',
      'RAG',
      'LangChain',
      'FAISS',
      'Hugging Face',
      'Prompt Engineering',
    ],
  },
  {
    number: '04',
    title: 'Frameworks',
    skills: ['PyTorch', 'TensorFlow', 'Scikit-learn', 'FastAPI', 'Flask'],
  },
  {
    number: '05',
    title: 'Tools & Databases',
    skills: [
      'PostgreSQL',
      'AWS',
      'Docker',
      'Git',
      'Pinecone',
      'Google Gemini',
      'n8n',
    ],
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: 'onetab',
    company: 'OneTab AI',
    role: 'AI Intern',
    period: 'AUGUST 2026 – SEPTEMBER 2026',
    highlights: [
      'Worked on ML, NLP and Generative AI workflows.',
      'Applied preprocessing, model experimentation and prompt engineering.',
    ],
  },
  {
    id: 'tesreco',
    company: 'TESRECO Technologies',
    role: 'AI/ML Intern',
    period: 'JUNE 2026 – AUGUST 2026',
    highlights: [
      'Developed an AI code review tool using ML and NLP.',
      'Built NLP-ready datasets from open-source Python repositories.',
    ],
  },
  {
    id: 'infosys',
    company: 'Infosys Virtual Internship 6.0',
    role: 'ML Intern',
    period: 'FEBRUARY 2026 – APRIL 2026',
    highlights: [
      'Developed EPL points tally and top-scorer prediction models.',
    ],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'healthpulse',
    number: '01',
    name: 'HealthPulse',
    subtitle: 'Digital Healthcare Platform',
    description:
      'A digital healthcare platform featuring appointment booking, medical records, prescription management, scheduling and role-based authentication.',
    technologies: [
      'React',
      'FastAPI',
      'Supabase',
      'Google Gemini',
      'Pinecone',
      'n8n',
      'Telegram',
    ],
    features: [
      'Appointment booking and clinical scheduling workflows',
      'Structured medical records and prescription management',
      'Role-based authentication with Gemini, Pinecone, n8n and Telegram workflows',
    ],
    visualType: 'healthpulse',
    githubUrl: 'https://github.com/vaibhav200-4',
    repoKeywords: ['healthpulse', 'health-pulse', 'healthcare'],
  },
  {
    id: 'carbonvault',
    number: '02',
    name: 'CarbonVault',
    subtitle: 'AI-Powered Carbon Credit Marketplace',
    description:
      'A platform featuring carbon asset management, ESG reporting, AI-powered fraud detection and satellite imagery analysis using NDVI and LST.',
    technologies: [
      'Python',
      'Machine Learning',
      'NDVI & LST',
      'Fraud Detection',
      'ESG Reporting',
    ],
    features: [
      'Carbon asset management and structured ESG reporting',
      'AI-powered fraud detection for carbon credit integrity',
      'Satellite imagery analysis combining NDVI and Land Surface Temperature (LST)',
    ],
    visualType: 'carbonvault',
    githubUrl: 'https://github.com/05shubhjain/AI-carbon-vault',
    repoKeywords: ['carbonvault', 'carbon-vault', 'carbon'],
  },
  {
    id: 'gdpr-checker',
    number: '03',
    name: 'AI-Powered GDPR Compliance Checker',
    subtitle: 'RAG Compliance Analysis System',
    description:
      'A RAG-based compliance analysis system using Pinecone and LLM reasoning to analyze 99 GDPR articles and 337 compliance obligations.',
    technologies: ['Python', 'RAG', 'Pinecone', 'LLMs', 'Prompt Engineering'],
    features: [
      'Vector retrieval across all 99 GDPR articles in Pinecone',
      'Structured evaluation covering 337 compliance obligations',
      'LLM reasoning pipeline for traceable regulatory gap analysis',
    ],
    visualType: 'gdpr',
    githubUrl: 'https://github.com/vaibhav200-4',
    repoKeywords: ['gdpr', 'compliance'],
  },
  {
    id: 'youtube-assistant',
    number: '04',
    name: 'YouTube AI Assistant',
    subtitle: 'Multilingual RAG Video Assistant',
    description:
      'A multilingual AI-powered YouTube assistant using RAG, FAISS, LangChain and LLMs. Supports English, Hindi and Hinglish.',
    technologies: ['Python', 'RAG', 'FAISS', 'LangChain', 'LLMs'],
    features: [
      'FAISS vector indexing and LangChain retrieval orchestration',
      'Grounded question answering over video transcripts',
      'Multilingual support across English, Hindi and Hinglish',
    ],
    visualType: 'youtube',
    githubUrl: 'https://github.com/vaibhav200-4',
    repoKeywords: ['youtube', 'yt-ai', 'video'],
  },
  {
    id: 'kochi-metro',
    number: '05',
    name: 'AI-Driven Kochi Metro Rail Scheduling',
    subtitle: 'Predictive Transit Operational Planning',
    description:
      'A predictive analytics-based system for intelligent metro scheduling and operational planning.',
    technologies: [
      'Python',
      'Machine Learning',
      'Predictive Analytics',
      'Data Science',
    ],
    features: [
      'Predictive modeling for rail corridor demand patterns',
      'Intelligent metro train scheduling and headway optimization',
      'Data-driven operational planning support',
    ],
    visualType: 'kochi',
    githubUrl: 'https://github.com/vaibhav200-4',
    repoKeywords: ['kochi', 'metro', 'rail', 'scheduling'],
  },
];

export const LAB_EXPERIMENTS: LabItem[] = [
  {
    title: 'Agentic RAG Pipelines',
    focus: 'GENERATIVE AI · LANGCHAIN',
    description:
      'Ongoing experimentation with hybrid vector retrieval, structured tool routing, and evaluation prompts across Pinecone and FAISS.',
    href: 'https://github.com/vaibhav200-4',
  },
  {
    title: 'NLP Code Review Datasets',
    focus: 'NLP · PYTHON REPOSITORIES',
    description:
      'Curating open-source Python corpora and transformer preprocessing pipelines for automated static and semantic code review.',
    href: 'https://github.com/vaibhav200-4',
  },
  {
    title: 'Predictive Modeling Benchmarks',
    focus: 'MACHINE LEARNING · KAGGLE',
    description:
      'Iterative tabular modeling, feature engineering, and forecasting notebooks across sports and operational datasets.',
    href: 'https://www.kaggle.com/vaibhavsoni11121',
  },
];

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    number: '01',
    title: 'Finalist — Smart India Hackathon 2025',
    context: 'NATIONAL INNOVATION COMPETITION',
    detail:
      'Selected as a national finalist in Smart India Hackathon 2025 for applied AI engineering.',
  },
  {
    number: '02',
    title: '5+ National-Level Hackathons',
    context: 'COMPETITIVE PROTOTYPING',
    detail:
      'Participated across five-plus national hackathons building machine learning, RAG, and intelligent software systems.',
  },
  {
    number: '03',
    title: 'Google Cloud Arcade Champion',
    context: 'CLOUD & AI INFRASTRUCTURE MILESTONE',
    detail:
      'Earned the Google Cloud Arcade Champion milestone across hands-on cloud, data, and AI labs.',
  },
];

export const PUBLICATIONS: PublicationItem[] = [
  {
    number: 'P—01',
    title: 'Sustainable Waste Management in Indore',
    venue: 'Presented at ICSG Summit, IIM Bodh Gaya',
    type: 'CONFERENCE PRESENTATION',
    citationNote:
      'Research presentation examining sustainable urban waste management approaches in Indore.',
  },
  {
    number: 'P—02',
    title: 'AI-Enhanced Intelligent Attendance Management Framework',
    venue: 'Published in Indian Journal of Natural Sciences',
    type: 'JOURNAL PUBLICATION',
    citationNote:
      'Published research paper detailing an AI-enhanced framework for intelligent attendance management.',
  },
];
