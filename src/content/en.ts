import type { ProjectsCopy } from './projects'
export const en = {
  seoTitle: 'Gerson Ramírez — Software Engineer | GERCO',
  seoDescription:
    'Software engineer focused on backend, integrations and cloud, specializing in cybersecurity. APIs, microservices and MCP tools for telecom and digital health.',
  nav: ['About', 'Experience', 'Projects', 'Skills', 'Contact'],
  aboutTitle: 'About me',
  skip: 'Skip intro',
  scroll: 'Scroll',
  role: 'Software Engineer · Backend, Cloud & Security',
  cv: 'Resume',
  menu: 'Menu',
  close: 'Close',
  top: 'Back to top',
  copied: 'Copied',
  copy: 'Copy email',
  send: 'Send email',
  cert: 'Certifications',
  education: 'Education & Teaching',
  cta: "What's the hardest part of the system you're building?",
  about: [
    "I'm Gerson Ramírez. I go by Gerco. I build APIs for Tigo Guatemala and design cloud infrastructure for healthcare software. My background in cybersecurity comes in handy when I have to decide who can access a clinical record or what a bank needs to know about a SIM change.",
    "I like seeing my code at work. For CONGENIA, I traveled to Cobán to test the software with hospital staff. Sometimes I’m the one using it. That's how I ended up writing my own Pomodoro timer.",
  ],
  stats: [
    'customers across Tigo’s digital channels',
    'activations during a CRM migration',
    'maintenance windows in production',
    'AWS certifications',
  ],
  career: [
    ['IT Digital Engineer', 'Jul 2026 – Present'],
    ['IT Analyst', 'May 2025 – Jul 2026'],
    ['Engineering Apprentice', 'Feb – May 2025'],
  ],
  summary:
    'I work with business and engineering teams on the services behind Mi Tigo, WhatsApp, the chatbot and the automated phone system. I stay involved through deployment and monitor how changes behave in production.',
  achievements: [
    'During a CRM migration, I designed the API that let **both systems run in parallel**. We activated **100,000+ new customers** without disrupting digital channels.',
    'I delivered **8 initiatives for Mi Tigo**, connecting Angular and Drupal interfaces to REST and XML services.',
    'I migrated **18 APIs to Node.js 26**. Updating dependencies and refactoring the code improved our security coverage metric by **2%**.',
    'I added **automated security checks** to GitLab with SonarQube, Semgrep and Trivy to flag high and critical vulnerabilities before deployment.',
    'I managed **80+ maintenance windows**, from change requests and rollback plans to deployment and monitoring.',
  ],
  codeTitle: 'Public code',
  viewProject: 'View project',
  repository: 'View on GitHub',
  projects: {
    congenia: {
      title: 'CONGENIA',
      tag: 'Software & backend architect · 2026',
      intro:
        'How can clinicians spot congenital conditions that may go unreported? I built the backend for a clinical decision support tool and tested it with staff at Cobán Regional Hospital.',
      sections: [
        [
          'Clinical records',
          'I modeled clinical data with FHIR and set up identity management, access controls and encryption following HIPAA guidelines. The system supports clinicians as they review cases.',
        ],
        [
          'Reporting on AWS',
          'I defined the infrastructure in code. Node.js services use S3, databases, Redis and queues for background jobs. I integrated AI-assisted reporting and an analytics pipeline to flag possible gaps in genetic disease reporting.',
        ],
        [
          'From Cobán to Antigua',
          'In September 2026, I worked with hospital leadership to incorporate feedback from the on-site pilot. I also presented CONGENIA to national health institutions at the CEPCAL Rare Diseases Congress in Antigua.',
        ],
      ],
    },
    biovant: {
      title: 'Member support',
      tag: 'ASI/Biovant · Software architect · 2026',
      intro:
        'I brought web chat and WhatsApp into one inbox so a healthcare association could follow each member’s inquiry from first contact to handoff.',
      sections: [
        [
          'When to bring in an agent',
          'I worked directly with the association to prioritize requests for each iteration. We separated recurring questions from cases that needed an agent.',
        ],
        [
          'One conversation history',
          'I connected WhatsApp Business and web chat to Chatwoot. An automated flow answers routine questions and passes the remaining cases to the support team with their history.',
        ],
        [
          'Operating costs',
          'I deployed the platform on infrastructure the association already managed, with no additional platform or licensing costs.',
        ],
      ],
    },
    sim: {
      title: 'SIM swap checks',
      tag: 'Tigo · Fraud prevention',
      intro:
        'I built an API that lets financial institutions check whether a phone number recently changed SIM cards.',
      sections: [
        [
          'A signal for fraud teams',
          'A recent SIM change can be legitimate. The financial institution needs that information alongside its own checks when assessing a transaction.',
        ],
        [
          'The API contract',
          'I implemented the service on the telecom side and aligned its interface with TM Forum Open APIs. Banks can request the SIM change signal and apply their own risk policies.',
        ],
      ],
    },
    crm: {
      title: 'Two CRMs, one activation flow',
      tag: 'Tigo · Integration',
      intro:
        'More than 100,000 new customers joined during a CRM migration without disruption to digital channels.',
      sections: [
        [
          'The transition',
          'Tigo needed to keep activating customers while its existing CRM and its replacement were both in use. The digital channels had to keep working throughout the migration.',
        ],
        [
          'Where I put the integration',
          'I designed an intermediate API between the channels and the two CRMs. It gave the channels a single way to handle activations while both systems were live.',
        ],
      ],
    },
    mcp: {
      title: 'Self-service tools',
      tag: 'Tigo · AI agents',
      intro:
        'I designed APIs and MCP tools for customers who use Mi Tigo, WhatsApp, the chatbot or the automated phone line.',
      sections: [
        [
          'Four entry points',
          'Customers can ask for the same service by phone, in a conversation or through an app. Each interface needs a way to reach the underlying business operation.',
        ],
        [
          'APIs and tools',
          'I designed the service APIs and the tools that expose operations to AI agents through the Model Context Protocol. Both were part of Tigo’s self-service program.',
        ],
      ],
    },
    ngtv: {
      title: 'NGTV',
      tag: 'Tigo · Field operations',
      intro: 'I built and maintained a field support app for Tigo’s installation technicians.',
      sections: [
        [
          'On site',
          'A technician working at a customer’s home relies on the app during installation. A problem that shows up on the phone can start in the mobile client or in one of the services behind it.',
        ],
        [
          'My responsibility',
          'I developed and maintained the application, its backend and the supporting microservices. That scope let me follow a field issue from the technician’s screen through to the service handling the request.',
        ],
      ],
    },
    peek: {
      title: 'screen-peek',
      tag: 'Developer tools · Claude Code',
      intro:
        'A live side panel for seeing the screenshots Claude Code receives, even when the browser is running on a remote machine.',
      sections: [
        [
          'The missing view',
          'When I work over SSH, the browser can be on another machine. I wanted to see the same page the model was looking at without leaving the terminal.',
        ],
        [
          'Inside the panel',
          'I built a TypeScript plugin that collects images from Playwright, Chrome DevTools, other MCP tools and file reads. In supported terminals, it shows PNG previews next to a log of browser actions.',
        ],
        [
          'Looking back',
          'The local gallery keeps the latest 30 images per session for the five most recent sessions. I can step back through a sequence of clicks and see where the page changed.',
        ],
      ],
    },
    timer: {
      title: 'TimerApp',
      tag: 'Personal project · iPhone',
      intro:
        'I use Pomodoro every day. After looking through timers with in-app purchases, I wrote a free one in Swift.',
      sections: [
        [
          'A daily routine',
          'I wanted to set my own work and break intervals and reuse them without setting up the timer every morning.',
        ],
        [
          'During a session',
          'I added custom presets, a full-screen view and haptic feedback on iPhone. The interface changes with the current interval.',
        ],
      ],
    },
    shop: {
      title: 'UVShop',
      tag: 'UVG · Mobile platforms',
      intro:
        'A campus marketplace I built with Sebastian Huertas for students and entrepreneurs at Universidad del Valle de Guatemala.',
      sections: [
        [
          'Two sides of a sale',
          'We built a way for sellers to list and update products and for students to search the catalog, inspect an item and add it to a cart.',
        ],
        [
          'Building for Android',
          'We used Kotlin and Jetpack Compose for the screens, Google sign-in for accounts and Firebase Storage and Firestore for product images and live catalog updates.',
        ],
      ],
    },
  } satisfies ProjectsCopy,
  skills: [
    ['Architecture & AI', 'Cloud-native', 'Microservices', 'REST APIs', 'MCP', 'AI agents'],
    [
      'Development',
      'Node.js',
      'TypeScript',
      'Python',
      'PHP',
      'Angular',
      'React',
      'Web Components',
      'Drupal',
      'Strapi',
    ],
    [
      'AWS & Infrastructure',
      'EC2',
      'ECS',
      'S3',
      'IAM',
      'CloudFront',
      'ELB',
      'Bedrock',
      'CloudFormation',
      'GitLab CI',
    ],
    ['Security', 'SonarQube', 'Semgrep', 'Trivy', 'OWASP ZAP', 'Burp Suite', 'SAST/DAST'],
    ['Data', 'PostgreSQL', 'OracleDB', 'AS400', 'Cassandra', 'MongoDB', 'Redis'],
    ['Languages', 'Spanish (native)', 'English B2+'],
  ],
  certs: [
    { name: 'AWS Certified Cloud Practitioner', issuer: 'AWS', year: '2026', icon: 'cloud' },
    { name: 'AWS Certified AI Practitioner', issuer: 'AWS', year: '2026', icon: 'chip' },
    {
      name: 'IRSI Cybersecurity Guardian: Cybersecurity, Risk & Compliance',
      issuer: 'IRSI',
      year: '2024',
      icon: 'shield',
    },
    { name: 'Model Context Protocol: Advanced Topics', issuer: 'Anthropic', icon: 'network' },
    { name: 'AI Fluency', issuer: 'Anthropic', icon: 'chat' },
    { name: 'API Fundamentals Student Expert', issuer: 'Postman', icon: 'code' },
  ] as const,
  edu: [
    [
      'Universidad del Valle de Guatemala',
      '2022 – Nov 2026',
      'Computer Science & IT Engineering, specialization in Cybersecurity · GPA above 90/100, academic honors 2022–2026.',
    ],
    [
      'University Teaching Assistant, UVG',
      '2024 – Nov 2026',
      'I tutored students and graded coursework in Human-Computer Interaction, Algorithms, Networks, Theory of Computation and Physics I and II.',
    ],
  ],
}
