// Single source of truth for all site content.
// Edit here — every page reads from this file.

export const profile = {
  name: 'Ratnesh Ranve',
  first: 'Ratnesh',
  last: 'Ranve',
  role: 'Full-Stack MERN Developer',
  location: 'Indore, India',
  email: 'ratneshranve@gmail.com',
  available: 'Open to freelance projects & full-time roles',
  tagline:
    'I build, deploy and maintain real-world web applications — from React interfaces to Node APIs, MongoDB, payments and the Linux servers they run on.',
  photo: '/images/ratnesh-portrait.webp',
  photoFallback: '/images/ratnesh-original.jpg',
  links: {
    github: 'https://github.com/ratneshranve',
    linkedin: 'https://www.linkedin.com/in/ratnesh-ranve/',
    oldPortfolio: 'https://ratneshranve.github.io/portfolio/',
  },
}

export const roles = [
  'Full-Stack Developer',
  'React.js',
  'Node & Express',
  'MongoDB',
  'REST APIs',
  'VPS Deployment',
  'Integrations',
]

export const stats = [
  { value: 10, suffix: '+', label: 'Client projects worked on' },
  { value: 9.1, suffix: '', label: 'CGPA · B.Tech CSIT', decimals: 1 },
  { value: 6, suffix: '+', label: 'Third-party integrations' },
  { value: 2027, suffix: '', label: 'Graduating', plain: true },
]

export const about = {
  intro:
    'I’m a full-stack developer who likes owning the whole journey — understanding what a business actually needs, building the frontend and backend, wiring payments and maps, and shipping it to a server that stays up.',
  long: [
    'I currently work as a Software Developer Intern at Appzeto, where I handle frontend, backend, deployment and client requirements across multiple client projects — food delivery platforms, e-commerce apps, subscription systems and admin dashboards.',
    'I’m pursuing a B.Tech in Computer Science & Information Technology at IPS Academy, Indore (RGPV), graduating in 2027. Outside client work, I’m strengthening Java DSA, system design and exploring mobile and AI integration.',
  ],
}

export const education = {
  degree: 'B.Tech — Computer Science & Information Technology',
  college: 'IPS Academy, Institute of Engineering & Science, Indore',
  university: 'Rajiv Gandhi Proudyogiki Vishwavidyalaya (RGPV)',
  period: '2023 — 2027',
  cgpa: '9.1',
}

export const experience = [
  {
    company: 'Appzeto',
    role: 'Software Developer Intern',
    dept: 'Development',
    period: 'Apr 2026 — Present',
    current: true,
    summary:
      'Working across the complete MERN workflow for multiple client projects — frontend, backend, integrations, deployment and client communication.',
    groups: [
      {
        title: 'Frontend',
        items: [
          'Responsive React.js applications and reusable UI components',
          'Business workflows wired to backend APIs',
          'Client-requested UI changes, usability & performance fixes',
        ],
      },
      {
        title: 'Backend',
        items: [
          'Node.js / Express REST APIs with MongoDB',
          'Authentication and role-based access control',
          'Order, subscription and delivery workflows',
        ],
      },
      {
        title: 'Deployment',
        items: [
          'Linux VPS, Nginx reverse proxy, PM2 process management',
          'Domain & server configuration, production troubleshooting',
          'Release support for Android & iOS builds',
        ],
      },
      {
        title: 'Client work',
        items: [
          'Translating business requirements into features',
          'Managing changes across several live projects',
          'Post-delivery support and maintenance',
        ],
      },
    ],
  },
]

export const services = [
  {
    icon: 'Layers',
    title: 'Full-Stack MERN Apps',
    text: 'Complete applications — React frontend, Node/Express API, MongoDB — built around your actual business workflow.',
  },
  {
    icon: 'LayoutDashboard',
    title: 'Admin Dashboards',
    text: 'Order, user, payout and content management panels with role-based access.',
  },
  {
    icon: 'ShoppingBag',
    title: 'E-commerce & Food Platforms',
    text: 'Catalogs, carts, orders, delivery zones, subscriptions and restaurant workflows.',
  },
  {
    icon: 'Plug',
    title: 'Integrations',
    text: 'Razorpay, Google Maps, Cloudinary, Firebase push, Email & OTP, external REST APIs.',
  },
  {
    icon: 'Server',
    title: 'Deployment & VPS',
    text: 'Linux VPS setup, Nginx, PM2, domains, SSL and keeping production healthy.',
  },
  {
    icon: 'Wrench',
    title: 'Fixes & Improvements',
    text: 'Debugging live issues and improving existing apps without breaking what works.',
  },
]

export const skills = {
  Frontend: ['React.js', 'JavaScript', 'HTML5', 'CSS3', 'Tailwind CSS', 'Responsive Design'],
  Backend: ['Node.js', 'Express.js', 'REST APIs', 'Authentication', 'RBAC', 'API Integration'],
  Database: ['MongoDB', 'MySQL (basic)'],
  DevOps: ['Linux VPS', 'Nginx', 'PM2', 'Git', 'GitHub', 'Production Debugging'],
  Integrations: ['Razorpay', 'Google Maps API', 'Cloudinary', 'Firebase FCM', 'Email & OTP'],
}

export const learning = ['Java & DSA', 'React Native CLI', 'Flutter', 'AI Integration', 'System Design']

export const achievements = [
  {
    title: 'GSSoC ’25',
    sub: 'GirlScript Summer of Code',
    text: 'Selected as a contributor for GirlScript Summer of Code 2025.',
    tag: 'Open Source',
  },
  {
    title: 'Hacktoberfest 2025',
    sub: 'HotWax Commerce · Issue #468',
    text: 'Contributed to HotWax during Hacktoberfest 2025.',
    tag: 'Open Source',
  },
  {
    title: 'SnowHacks ’26',
    sub: 'Finalist',
    text: 'Reached the finals of SnowHacks 2026.',
    tag: 'Hackathon',
  },
  {
    title: 'SSH ’26',
    sub: 'Finalist',
    text: 'Finalist at SSH 2026 hackathon.',
    tag: 'Hackathon',
  },
  {
    title: 'FCAT',
    sub: 'Shortlisted',
    text: 'Shortlisted in the FCAT selection process.',
    tag: 'Recognition',
  },
]

// status: live | delivered | ongoing | hold | academic | planning
export const projects = [
  {
    slug: 'oyechotuu',
    name: 'OyeChotuu',
    alias: 'DardeComer',
    domain: 'Food Delivery · Quick Commerce · Milk Subscriptions',
    status: 'ongoing',
    statusLabel: 'In production · maintained',
    year: '2026',
    featured: true,
    mock: 'food',
    hue: ['#ff6a3d', '#ffb547'],
    summary:
      'A multi-service platform combining food ordering, restaurant operations, quick commerce, delivery management and daily milk subscriptions.',
    contributions: [
      'Food ordering & restaurant workflows, home kitchen and home bakery flows',
      'Custom cake ordering',
      'Milk subscription plans with remaining-day management',
      'Delivery zones, location management and delivery-boy assign / reassign',
      'Restaurant billing and payout workflows, admin order operations',
      'Firebase push-notification troubleshooting',
      'Cloudinary → VPS media migration',
      'VPS deployment, Nginx & PM2 management, production bug fixing',
      'Android & iOS release support',
    ],
    tech: ['React', 'Node.js', 'Express', 'MongoDB', 'Firebase', 'Cloudinary', 'Google Maps', 'Nginx', 'PM2'],
  },
  {
    slug: 'barodamart',
    name: 'BarodaMart',
    domain: 'E-commerce · Marketplace',
    status: 'live',
    statusLabel: 'Live on Play Store',
    year: '2026',
    featured: true,
    mock: 'shop',
    hue: ['#6c5cff', '#38bdf8'],
    summary:
      'A marketplace application taken through development, client changes, purchasing and release — Android apps published on Google Play.',
    contributions: [
      'Application development and client-requested changes',
      'Purchasing coordination and release activities',
      'Deployment and Play Store publishing support',
    ],
    tech: ['MERN', 'REST APIs', 'Deployment', 'Play Store'],
  },
  {
    slug: 'foodgalaxy',
    name: 'FoodGalaxy',
    domain: 'Food Ordering · Restaurant Platform',
    status: 'live',
    statusLabel: 'Live on Play Store',
    year: '2026',
    featured: true,
    mock: 'food2',
    hue: ['#10b981', '#a3e635'],
    summary:
      'Restaurant and food-ordering platform with Android apps live on the Play Store, backed by a PM2-managed Node backend.',
    contributions: [
      'Application development and client modifications',
      'Domain & server configuration',
      'PM2-based backend deployment and production support',
      'Play Store release activities',
    ],
    tech: ['MERN', 'PM2', 'Nginx', 'Linux VPS'],
  },
  {
    slug: 'yatradesk',
    name: 'YatraDesk',
    domain: 'Travel Booking · Travel Services',
    status: 'ongoing',
    statusLabel: 'In development',
    year: '2026',
    featured: true,
    mock: 'travel',
    hue: ['#0ea5e9', '#22d3ee'],
    summary:
      'A travel booking platform — application development, UI changes for the client, server setup and SMS integration, with maps and payments planned.',
    contributions: [
      'Application development and client UI modifications',
      'Domain and server setup',
      'SMS integration work',
      'Maps & payment integration planning',
    ],
    tech: ['MERN', 'SMS API', 'Linux VPS'],
  },
  {
    slug: 'dailymealbox',
    name: 'Dailymealbox',
    domain: 'Meal Ordering Platform',
    status: 'delivered',
    statusLabel: 'Development complete',
    year: '2026',
    mock: 'meal',
    hue: ['#f43f5e', '#fb923c'],
    summary:
      'Meal-ordering platform — development, client changes, SMS integration and server setup, prepared for app release.',
    contributions: [
      'Application development and client modifications',
      'Domain & server configuration',
      'SMS integration work',
      'Deployment and release preparation',
    ],
    tech: ['MERN', 'SMS API', 'Nginx'],
  },
  {
    slug: 'bolibazaar',
    name: 'Bolibazaar',
    domain: 'Marketplace · Business App',
    status: 'ongoing',
    statusLabel: 'In progress',
    year: '2026',
    mock: 'shop2',
    hue: ['#eab308', '#f97316'],
    summary:
      'Marketplace application — development, server setup, Google Maps configuration, and coordination of payment & SMS integrations.',
    contributions: [
      'Application development',
      'Domain & server configuration',
      'Google Maps key configuration',
      'Payment and SMS integration coordination',
    ],
    tech: ['MERN', 'Google Maps', 'Payments', 'SMS'],
  },
  {
    slug: 'tuggo',
    name: 'Tuggo',
    domain: 'Client Software Application',
    status: 'delivered',
    statusLabel: 'Delivered',
    year: '2026',
    mock: 'dash',
    hue: ['#8b5cf6', '#ec4899'],
    summary: 'A client application developed and delivered through Appzeto.',
    contributions: ['Development through to client delivery'],
    tech: ['MERN'],
  },
  {
    slug: 'solar-website',
    name: 'Solar Business Website',
    domain: 'Solar Energy · Business Website',
    status: 'delivered',
    statusLabel: 'Business website',
    year: '2026',
    mock: 'web',
    hue: ['#f59e0b', '#84cc16'],
    summary: 'A business website for a solar energy company — homepage presentation, banners and visual design.',
    contributions: ['Homepage presentation and banners', 'Website design to client requirements'],
    tech: ['React', 'Tailwind CSS'],
  },
  {
    slug: 'leadgen',
    name: 'LeadGen',
    domain: 'AI Lead Intelligence · Academic Major Project',
    status: 'academic',
    statusLabel: 'Final-year project · approved',
    year: '2026–27',
    featured: true,
    mock: 'ai',
    hue: ['#a855f7', '#6366f1'],
    summary:
      'An AI-powered lead intelligence & sales automation platform — my final-year major project, approved by the Project Review Committee.',
    contributions: [
      'Multi-channel lead ingestion — email and web forms into one place',
      'ML-based lead scoring to estimate conversion probability',
      'LLM-generated follow-up messages to assist sales teams',
    ],
    tech: ['MERN', 'Machine Learning', 'LLM APIs'],
  },
]

export const statusStyles = {
  live: 'Live',
  delivered: 'Delivered',
  ongoing: 'Active',
  hold: 'On hold',
  academic: 'Academic',
  planning: 'Planning',
}

export const nav = [
  { to: '/', label: 'Home' },
  { to: '/work', label: 'Work' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]
