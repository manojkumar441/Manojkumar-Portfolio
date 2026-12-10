/**
 * Verified initial portfolio content for Ramagiri Manoj Kumar.
 * Populated from attached resume PDF, GitHub (manojkumar441), and LinkedIn profile.
 * Used as initial fallback prior to Firestore seeding and as the source
 * for the Admin Dashboard one-click Firestore initialization.
 */

export const INITIAL_PROFILE = {
  name: 'Ramagiri Manoj Kumar',
  role: 'Software Developer',
  headlineAccent: 'practical applications.',
  introduction:
    'Software development enthusiast building responsive web applications with Python, JavaScript, React.js, HTML5, CSS3, and SQL.',
  email: 'ramagiri.manojkumar77@gmail.com',
  phone: '+91 6300318265',
  location: 'Hyderabad, Telangana, India',
  profileImage: 'https://avatars.githubusercontent.com/u/210252904?v=4',
  resumeUrl: '/assets/aistudio/Ramagiri_Manoj_kumar_Dec_1f4f24fe.pdf',
  resumeFileName: 'Ramagiri_Manoj_Kumar_Resume.pdf',
  professionalSummary:
    'Software development enthusiast with practical knowledge of Python, JavaScript, React.js, HTML5, CSS3, and SQL. Applied technical skills through continuous coding practice and development of multiple projects. Strong foundation in programming fundamentals, data structures, database management, and problem-solving through LeetCode practice. Focused on building responsive applications and developing practical software solutions.',
  university: 'JNTUH University College of Engineering, Rajanna Sircilla',
  degree: 'B.Tech in Electronics and Communication Engineering',
  graduationPeriod: '2022 – 2026',
  cgpa: '7.16/10',
  socialLinks: {
    github: 'https://github.com/manojkumar441',
    linkedin: 'https://www.linkedin.com/in/ramagiri-manojkumar/',
    leetcode: 'https://leetcode.com/u/Manoj_kumar_441/',
    geeksforgeeks: 'https://www.geeksforgeeks.org/profile/ramagirimanoj441',
  },
};

export const INITIAL_SKILLS = [
  { id: 'skill-python', category: 'Programming Languages', skillName: 'Python', icon: 'code', categoryOrder: 1, displayOrder: 1, isVisible: true },
  { id: 'skill-js', category: 'Programming Languages', skillName: 'JavaScript', icon: 'code', categoryOrder: 1, displayOrder: 2, isVisible: true },
  { id: 'skill-ts', category: 'Programming Languages', skillName: 'TypeScript', icon: 'code', categoryOrder: 1, displayOrder: 3, isVisible: true },

  { id: 'skill-html5', category: 'Frontend Development', skillName: 'HTML5', icon: 'layout', categoryOrder: 2, displayOrder: 1, isVisible: true },
  { id: 'skill-css3', category: 'Frontend Development', skillName: 'CSS3', icon: 'palette', categoryOrder: 2, displayOrder: 2, isVisible: true },
  { id: 'skill-react', category: 'Frontend Development', skillName: 'React.js', icon: 'atom', categoryOrder: 2, displayOrder: 3, isVisible: true },
  { id: 'skill-tailwind', category: 'Frontend Development', skillName: 'Tailwind CSS', icon: 'palette', categoryOrder: 2, displayOrder: 4, isVisible: true },

  { id: 'skill-rest', category: 'Backend Development', skillName: 'REST APIs', icon: 'server', categoryOrder: 3, displayOrder: 1, isVisible: true },
  { id: 'skill-node', category: 'Backend Development', skillName: 'Node.js', icon: 'server', categoryOrder: 3, displayOrder: 2, isVisible: true },
  { id: 'skill-express', category: 'Backend Development', skillName: 'Express.js', icon: 'server', categoryOrder: 3, displayOrder: 3, isVisible: true },
  { id: 'skill-django', category: 'Backend Development', skillName: 'Django', icon: 'server', categoryOrder: 3, displayOrder: 4, isVisible: true },

  { id: 'skill-postgres', category: 'Database & Cloud', skillName: 'PostgreSQL', icon: 'database', categoryOrder: 4, displayOrder: 1, isVisible: true },
  { id: 'skill-mysql', category: 'Database & Cloud', skillName: 'MySQL', icon: 'database', categoryOrder: 4, displayOrder: 2, isVisible: true },
  { id: 'skill-sql', category: 'Database & Cloud', skillName: 'SQL', icon: 'table', categoryOrder: 4, displayOrder: 3, isVisible: true },
  { id: 'skill-firebase', category: 'Database & Cloud', skillName: 'Firebase', icon: 'database', categoryOrder: 4, displayOrder: 4, isVisible: true },

  { id: 'skill-git', category: 'Tools', skillName: 'Git', icon: 'git-branch', categoryOrder: 5, displayOrder: 1, isVisible: true },
  { id: 'skill-github', category: 'Tools', skillName: 'GitHub', icon: 'github', categoryOrder: 5, displayOrder: 2, isVisible: true },
  { id: 'skill-vscode', category: 'Tools', skillName: 'VS Code', icon: 'terminal', categoryOrder: 5, displayOrder: 3, isVisible: true },
  { id: 'skill-vite', category: 'Tools', skillName: 'Vite', icon: 'terminal', categoryOrder: 5, displayOrder: 4, isVisible: true },

  { id: 'skill-dsa', category: 'Core Concepts', skillName: 'Data Structures', icon: 'cpu', categoryOrder: 6, displayOrder: 1, isVisible: true },
  { id: 'skill-oop', category: 'Core Concepts', skillName: 'Object-Oriented Programming', icon: 'boxes', categoryOrder: 6, displayOrder: 2, isVisible: true },
  { id: 'skill-ps', category: 'Core Concepts', skillName: 'Problem Solving', icon: 'sparkles', categoryOrder: 6, displayOrder: 3, isVisible: true },
];

export const INITIAL_PROJECTS = [
  {
    id: 'habit-tracker-application',
    title: 'Habit Tracker Application',
    slug: 'habit-tracker-application',
    description:
      'Developed HabitFlow, a habit tracking application using React.js and Firebase Authentication to help users build consistent daily routines and track streaks.',
    features: [
      'Implemented user signup and login using Firebase Authentication.',
      'Added features to create, manage, and mark daily habits as completed.',
      'Displayed habit progress and streaks to help users track consistency.',
      'Responsive UI built with React.js, JavaScript, and CSS.',
    ],
    technologies: ['React.js', 'JavaScript', 'Firebase', 'CSS'],
    imageUrl: '',
    githubUrl: 'https://github.com/manojkumar441/HabitFlow',
    liveDemoUrl: 'https://habit-flow-sigma-ten.vercel.app',
    displayOrder: 1,
    isPublished: true,
  },
  {
    id: 'data-visualization-dashboard',
    title: 'Data Visualization Dashboard',
    slug: 'data-visualization-dashboard',
    description:
      'Developed a responsive analytics dashboard using React.js and Vite with interactive charts, Axios data fetching, and Google authentication.',
    features: [
      'Created charts and graphs to display key metrics in a clear visual format.',
      'Implemented Google Login and Signup for user authentication.',
      'Used Axios to fetch data and built an intuitive statistics interface.',
      'Responsive layout engineered with React.js, Vite, and CSS.',
    ],
    technologies: ['React.js', 'JavaScript', 'Vite', 'Axios', 'CSS'],
    imageUrl: '',
    githubUrl: 'https://github.com/manojkumar441/dashboard',
    liveDemoUrl: 'https://dashboard-34likc3sn-nxtgen-coders1.vercel.app',
    displayOrder: 2,
    isPublished: true,
  },
  {
    id: 'smart-food-donation-platform',
    title: 'Smart Food Donation Platform',
    slug: 'smart-food-donation-platform',
    description:
      'Developed a full-stack web application connecting food donors with NGOs and communities to reduce food waste and coordinate pickups.',
    features: [
      'Simple interface for restaurants, hotels, and individuals to donate surplus food.',
      'Helps NGOs discover available food listings and coordinate collection.',
      'Built with React.js, Tailwind CSS, Node.js, and Express.js.',
      'Designed to minimize food waste and support people facing hunger.',
    ],
    technologies: ['React.js', 'Tailwind CSS', 'Node.js', 'Express.js'],
    imageUrl: '',
    githubUrl: 'https://github.com/manojkumar441/smart-food-donation',
    liveDemoUrl: '',
    displayOrder: 3,
    isPublished: true,
  },
  {
    id: 'public-transport-delay',
    title: 'Public Transport Delay Tracker',
    slug: 'public-transport-delay-tracker',
    description:
      'Built a commuter web application with React.js and TypeScript to monitor public transit routes, schedule updates, and delay statuses.',
    features: [
      'Clean route and schedule status interface for commuters.',
      'Structured TypeScript state handling and modular UI components.',
      'Deployed live on Vercel for instant browser access.',
    ],
    technologies: ['React.js', 'TypeScript', 'Tailwind CSS', 'Vite'],
    imageUrl: '',
    githubUrl: 'https://github.com/manojkumar441/Public-Transport-Delay',
    liveDemoUrl: 'https://public-transport-delay-five.vercel.app',
    displayOrder: 4,
    isPublished: true,
  },
];

export const INITIAL_EDUCATION = [
  {
    id: 'edu-jntuh-rs',
    institution: 'JNTUH University College of Engineering, Rajanna Sircilla',
    degree: 'B.Tech in Electronics and Communication Engineering',
    duration: '2022 – 2026',
    cgpa: '7.16/10',
    displayOrder: 1,
    isVisible: true,
  },
];

export const INITIAL_CERTIFICATIONS = [
  {
    id: 'cert-ccbp-intensive',
    title: 'CCBP 4.0 Intensive Assessment',
    organization: 'FutureSkills Prime',
    achievement: 'Gold Category',
    score: '90/100',
    certificateImageUrl: '',
    credentialUrl: '',
    issueDate: '',
    displayOrder: 1,
    isVisible: true,
  },
  {
    id: 'cert-iirs-isro',
    title: 'AI/ML for Geodata Analysis',
    organization: 'IIRS, ISRO',
    achievement: '',
    score: '',
    certificateImageUrl: '',
    credentialUrl: '',
    issueDate: '',
    displayOrder: 2,
    isVisible: true,
  },
  {
    id: 'cert-agrtas-ml',
    title: 'Machine Learning with Python',
    organization: 'AGRTAS Edutech',
    achievement: '',
    score: '',
    certificateImageUrl: '',
    credentialUrl: '',
    issueDate: '',
    displayOrder: 3,
    isVisible: true,
  },
];

export const INITIAL_ACHIEVEMENTS = [
  {
    id: 'ach-ccbp-gold',
    title: 'Achieved Gold Category with 90/100 in the CCBP 4.0 Intensive Assessment.',
    description: 'Recognized by FutureSkills Prime for strong overall assessment performance.',
    category: 'Assessment',
    displayOrder: 1,
    isVisible: true,
  },
  {
    id: 'ach-gfg-100',
    title: 'Solved 100+ problems on GeeksforGeeks.',
    description: 'Consistent practice across algorithms, arrays, strings, and core data structures.',
    category: 'Problem Solving',
    displayOrder: 2,
    isVisible: true,
  },
  {
    id: 'ach-leetcode-70',
    title: 'Solved 70+ problems on LeetCode.',
    description: 'Structured problem-solving practice focused on time and space complexity.',
    category: 'Problem Solving',
    displayOrder: 3,
    isVisible: true,
  },
];

export const INITIAL_CODING_PROFILES = [
  {
    id: 'cp-geeksforgeeks',
    platform: 'GeeksforGeeks',
    profileUrl: 'https://www.geeksforgeeks.org/profile/ramagirimanoj441',
    problemsSolved: '100+ problems solved',
    displayOrder: 1,
    isVisible: true,
  },
  {
    id: 'cp-leetcode',
    platform: 'LeetCode',
    profileUrl: 'https://leetcode.com/u/Manoj_kumar_441/',
    problemsSolved: '70+ problems solved',
    displayOrder: 2,
    isVisible: true,
  },
  {
    id: 'cp-github',
    platform: 'GitHub',
    profileUrl: 'https://github.com/manojkumar441',
    problemsSolved: '19 public repositories',
    displayOrder: 3,
    isVisible: true,
  },
];

export const INITIAL_EXPERIENCE = [];

export const INITIAL_SITE_SETTINGS = {
  websiteTitle: 'Ramagiri Manoj Kumar — Developer Portfolio',
  metaDescription:
    'Personal developer portfolio of Ramagiri Manoj Kumar, showcasing React.js, Python, JavaScript, SQL projects, education, certifications, and coding milestones.',
  defaultTheme: 'system',
  sectionVisibility: {
    about: true,
    skills: true,
    projects: true,
    education: true,
    highlights: true,
    contact: true,
    experience: true,
  },
};
