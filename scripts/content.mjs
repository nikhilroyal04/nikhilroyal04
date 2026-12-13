// Everything the profile says lives here. Edit, then `npm run render`.
import { T } from './lib/theme.mjs';

export const PROFILE = {
  name: 'NIKHIL CHAUDHARY',
  role: 'full-stack engineer',
  tagline: 'I build systems where latency, uptime and money matter.',
  location: 'NOIDA, IN',
  chips: [
    ['MULTI-TENANT SAAS', T.accent],
    ['LICENSING & PAYMENTS', T.amber],
    ['LIVE TRADING', T.up],
  ],
  kpis: [
    // value, label, spark from→to, colour
    ['2.5+', 'YEARS IN PROD', [1, 9], T.accent],
    ['1K+', 'ACTIVE USERS', [2, 10], T.violet],
    ['99.9%', 'UPTIME SLA', [8, 9], T.up],
    ['-70%', 'DEPLOY TIME', [10, 3], T.amber],
  ],
  ship: './ship --env=prod',
};

export const TAPE = [
  ['LIGHTHOUSE', '64→92', '▲ +43.8%'],
  ['API LATENCY', 'REST', '▼ -40%'],
  ['BACKEND THROUGHPUT', 'cache+index', '▲ +30%'],
  ['DEPLOY TIME', 'CI/CD+Docker', '▼ -70%'],
  ['PROD BUGS', 'automated tests', '▼ -25%'],
  ['DB PERFORMANCE', 'Mongo/MySQL', '▲ +35%'],
  ['SPRINT SUCCESS', '75→95%', '▲ +20pt'],
  ['UPTIME', 'multi-tenant', '● 99.9%'],
  ['ENGAGEMENT', 'mobile UX', '▲ +15%'],
  ['UI BUILD TIME', 'component lib', '▼ -20%'],
  ['CRITICAL DEFECTS', 'code review', '▼ -30%'],
  ['MODULES SHIPPED', 'MERN + RBAC', '▲ 12+'],
];

export const SECTIONS = [
  ['about', '01', 'ABOUT', 'whoami --verbose'],
  ['positions', '02', 'POSITIONS', 'live products I built end to end'],
  ['architecture', '03', 'ARCHITECTURE', 'the shape of a real-time system I build'],
  ['career', '04', 'CAREER', 'git log --graph'],
  ['market', '05', 'MARKET DATA', 'live from the GitHub API'],
  ['stack', '06', 'SECTOR HEATMAP', 'what runs in my production'],
];

export const PROJECTS = [
  {
    slug: 'avls',
    ticker: '$AVLS',
    title: 'locationtrack.in',
    subtitle: 'Automatic Vehicle Location System',
    status: 'LIVE',
    color: T.accent,
    desc: 'Real-time GPS fleet tracking with trip and route management, geo-fencing, role-based admin and fleet analytics.',
    stack: ['Next.js', 'Node.js', 'Kafka', 'WebSockets', 'Redis', 'MongoDB', 'Docker'],
    seed: 11,
  },
  {
    slug: 'lds',
    ticker: '$LDS',
    title: 'Licensing Platform',
    subtitle: 'White-label distribution system',
    status: 'PRIVATE',
    color: T.amber,
    desc: 'Partner panels on custom domains: licences and trials, branded self-hosted builds, wallet and payments, KYC, remote app protection.',
    stack: ['Node.js', 'React', 'Payments', 'Multi-tenant', 'KYC'],
    seed: 23,
  },
  {
    slug: 'stzl',
    ticker: '$STZL',
    title: 'startupzila.com',
    subtitle: 'Multi-tenant SaaS for startup ops',
    status: 'LIVE',
    color: T.violet,
    desc: 'AI workflow automation, WhatsApp/SMS/email campaigns, mentorship portals, CMS and tier-based pricing with tenant isolation.',
    stack: ['Node.js', 'React', 'AI workflows', 'Docker', 'Cloud'],
    seed: 37,
  },
  {
    slug: 'shdv',
    ticker: '$SHDV',
    title: 'shadivenue.com',
    subtitle: 'Multi-role venue booking',
    status: 'LIVE',
    color: T.pink,
    desc: 'Bookings for vendors, hotels and customers with guest management, real-time notifications and dynamic RBAC.',
    stack: ['Next.js', 'Node.js', 'MongoDB', 'Realtime', 'RBAC'],
    seed: 41,
  },
];

export const STACK = [
  ['FRONTEND', T.accent, ['React', 'Next.js', 'TypeScript', 'Redux', 'Tailwind', 'JavaScript', 'HTML/CSS']],
  ['BACKEND', T.up, ['Node.js', 'Express', 'Socket.io', 'REST APIs', 'Webhooks', 'Firebase', 'RBAC/Auth']],
  ['DATA & STREAMS', T.amber, ['MongoDB', 'Kafka', 'Redis', 'MySQL', 'QuestDB', 'Caching', 'Indexing']],
  ['DEVOPS & CLOUD', T.violet, ['Docker', 'AWS', 'Nginx', 'CI/CD', 'Linux', 'Rollbacks', 'Monitoring']],
];

export const LOG = [
  {
    lane: 0,
    hash: 'a91f3e2',
    refs: ['HEAD -> main', 'tag: now'],
    msg: 'feat: Full Stack @ Tech Culture — live trading & algo',
    when: 'Feb 2026 – now',
    detail: 'order execution · backtesting · real-time market data · low-latency dashboards',
  },
  {
    lane: 0,
    merge: true,
    hash: 'e47c0d9',
    refs: [],
    msg: "Merge branch 'side/ships' — products built end to end",
    when: '2024 – 2026',
    detail: 'locationtrack.in · shadivenue.com · startupzila.com · licensing platform',
  },
  {
    lane: 1,
    hash: '5d2b8aa',
    refs: ['side/ships'],
    msg: 'feat: fleet tracking, white-label licensing, SaaS',
    when: '',
    detail: 'Kafka · WebSockets · Redis · custom domains · wallets · KYC · tenant isolation',
  },
  {
    lane: 0,
    hash: '7c2d9b0',
    refs: [],
    msg: 'feat: Full Stack @ CMTAI — multi-tenant SaaS',
    when: 'Nov 2024 – Jan 2026',
    detail: '1K+ users @ 99.9% · APIs -40% latency · Lighthouse 64→92 · deploys -70%',
  },
  {
    lane: 0,
    hash: '3e8a41f',
    refs: [],
    msg: 'feat: MERN Stack @ Tangential Ed. Power',
    when: 'Jan 2024 – Oct 2024',
    detail: '12+ modules with RBAC · DB performance +35% · critical defects -30%',
  },
  {
    lane: 0,
    hash: '0b5f7d1',
    refs: [],
    msg: 'chore(edu): B.Sc. Computer Science @ Meerut College',
    when: '2020 – 2023',
    detail: 'git init',
  },
];
