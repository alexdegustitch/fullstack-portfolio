// data/personalProjectsData.js

/**
 * Structured data for personal software engineering projects
 */
export const personalProjectsData = [
  {
    id: 'mini-database-engine',
    title: 'Mini Database Engine',
    technologies: ['C++', 'ANTLR', 'Multithreading', 'B+ Tree', 'Buffer Pool'],
    details: [
      'Built a full-featured SQL engine in C++ from scratch with support for SELECT, INSERT, UPDATE, DELETE, subqueries, and WHERE conditions',
      'Implemented custom B+ Tree indexing for efficient data lookup',
      'Developed a page-based buffer pool manager using the Clock Replacement Algorithm',
      'Enabled thread-safe query execution using mutex locks',
    ],
    url : 'https://github.com/alexdegustitch/database_engine',
    image : '/img/personal-projects/mini-database-engine.png',
  },
  {
    id: 'chat-app-local-network',
    title: 'Chat App – Local Network Messaging System',
    technologies: ['C++', 'TCP', 'Multithreading', 'PostgreSQL'],
    details: [
      'Developed a terminal-based chat application in C++ with a multi-threaded TCP server for low-latency messaging over a local network',
      'Designed PostgreSQL-backed storage for users, chat rooms, and message history',
      'Interfaced with the database using libpqxx and optimized queries for scalable communication',
    ],
    url :'https://github.com/alexdegustitch/chat_app',
    image: '/img/personal-projects/chat-app-local-network.png',
  },
  {
    id: 'animal-kingdom-microservice',
    title: 'Animal Kingdom Microservice System',
    technologies: ['Java', 'Spring Boot', 'PostgreSQL', 'React.js', 'Tampermonkey Script', 'Quartz Scheduler'],
    details: [
      'Developed a microservice-based web application in Java to simulate sticker-based competitions',
      'Integrated a custom Tampermonkey script for real-time data collection',
      'Built a RESTful backend with Spring Boot and PostgreSQL',
      'Implemented a scheduling service using Quartz to automate competition stages',
    ],
    url:'https://github.com/alexdegustitch/animalKingdomFrontend',
    image: '/img/personal-projects/animal-kingdom-microservice.png',
  },
  {
    id: 'atp-tennis-network-analysis',
    title: 'ATP Tennis Network Analysis',
    technologies: ['Python', 'NetworkX', 'Pandas', 'Gephi'],
    details: [
      'Processed, cleaned, and performed preliminary analysis of raw match data using Pandas and NetworkX',
      'Modeled the tennis player network for relationship insights',
      'Analyzed and visualized the network structure using Gephi',
    ],
    url:'https://github.com/alexdegustitch/asm_project',
    image: '/img/personal-projects/atp-tennis-network-analysis.png',
  },
  {
    id: 'android-honey-market',
    title: 'Android Mobile Application for Honey Sales',
    technologies: ['Android Studio', 'Java', 'Firebase'],
    details: [
      'Developed an Android app in Java for listing and purchasing honey products',
      'Integrated Firebase Realtime Database for secure data storage and sync',
    ],
    url:'https://github.com/alexdegustitch/sale_of_honey',
    image: '/img/personal-projects/android-honey-market.png',
  },
  {
    id: 'openpgp-desktop-app',
    title: 'Desktop Application for OpenPGP Certificate Management',
    technologies: ['Java', 'OpenPGP', 'Bouncy Castle APIs', 'Cryptographic Algorithms'],
    details: [
      'Built a Java desktop app for key storage, import, encryption, and authentication using the OpenPGP protocol',
      'Utilized Bouncy Castle APIs for low-level cryptographic operations',
      'Ensured compatibility with other PGP-compliant applications on the market',
    ],
    url:'https://github.com/alexdegustitch/openpgp_project',
    image: '/img/personal-projects/openpgp-desktop-app.png',
  },
  {
    id: 'agri-products-web-app',
    title: 'Web Application for Online Sale of Agricultural Products',
    technologies: ['Java', 'Hibernate ORM', 'JSF', 'MySQL', 'PrimeFaces'],
    details: [
      'Developed a JSF/PrimeFaces web app with Hibernate ORM for buying and selling seedlings and agricultural products',
      'Used Google’s Distance Matrix API to calculate delivery times',
      'Generated invoices in PDF via iText and scheduled email notifications using JavaMail',
    ],
    url:'https://github.com/alexdegustitch/sale_of_agricultural_products',
    image: '/img/personal-projects/agri-products-web-app.png',
  },
  {
    id: 'pokemon-mini-info-system',
    title: 'Pokémon Mini Information System',
    technologies: ['Angular', 'TypeScript', 'MongoDB'],
    details: [
      'Created a MEAN-stack app to simulate Pokémon battles based on stats like HP, attack, and defense',
      'Stored competition history and Pokémon data in MongoDB',
    ],
    url:'https://github.com/alexdegustitch/pokemons',
    image: '/img/personal-projects/pokemon-mini-info-system.png',
  },
  {
    id: 'microjava-compiler',
    title: 'Compiler for MicroJava Programming Language',
    technologies: ['Java', 'JFlex', 'AST-CUP'],
    details: [
      'Implemented a full compiler: lexical analysis with JFlex and parsing with AST-CUP',
      'Built a semantic analyzer and bytecode generator targeting a custom VM',
    ],
    url:'https://github.com/alexdegustitch/micro_java_project',
    image: '/img/personal-projects/microjava-compiler.png',
  },
  {
    id: 'dots-and-boxes-game',
    title: 'Dots and Boxes Game',
    technologies: ['Java', 'Swing', 'Minimax Algorithm'],
    details: [
      'Developed a Java Swing game where players face an AI opponent with three difficulty levels',
      'Applied different Minimax algorithm variants to adjust AI complexity',
    ],
    url:'https://github.com/alexdegustitch/dots_and_boxes_game',
    image: '/img/personal-projects/dots-and-boxes-game.png',
  },
  {
    id: 'goodness-gang-system',
    title: 'Goodness Gang Mini Information System',
    technologies: ['PHP', 'MVC', 'MySQL', 'CodeIgniter'],
    details: [
      'Built a CodeIgniter MVC app simulating competitions between team-based participants',
      'Managed data persistence in MySQL and orchestrated team vs. team logic',
    ],
    url:'https://github.com/alexdegustitch/vitaklinci_app',
    image: '/img/personal-projects/goodness-gang-system.png',
  },
  {
    id: 'etfsocial-network',
    title: 'Social Network "ETFSocial"',
    technologies: ['PHP', 'Ajax', 'jQuery', 'MySQL', 'CodeIgniter'],
    details: [
      'Led a team of four to develop a mini social network for student networking',
      'Implemented all features from use-case specs and styled UI per a given prototype',
      'Managed source control with Git throughout development',
    ],
    url:'https://github.com/alexdegustitch/etf_social_app',
    image: '/img/personal-projects/etfsocial-network.png',
  },
  {
    id: 'planner-simulation',
    title: 'Mini Planner Simulation System',
    technologies: ['Java', 'Google Directions API', 'Distance Matrix API', 'Geocoding API', 'Geolocation API', 'YouTube Data API'],
    details: [
      'Built a Java desktop planner that schedules tasks and notifies users with chosen music tracks',
      'Calculated travel times via Google’s routing APIs and fetched music URLs using YouTube Data API',
    ],
    url:'https://github.com/alexdegustitch/planner_scheduler',
    image: '/img/personal-projects/planner-simulation.png',
  },
  {
    id: 'lotto-game-simulation',
    title: 'Lotto Game Simulation',
    technologies: ['Java', 'Swing', 'Multithreading'],
    details: [
      'Developed a Java Swing app to simulate lotto draws with multithreaded ticket generation',
      'Collected and displayed statistics per draw and cumulatively across simulations',
    ],
    url:'https://github.com/alexdegustitch/lotto_app',
    image: '/img/personal-projects/lotto-game-simulation.png',
  },
  {
    id: 'mini-functional-kernel',
    title: 'Small Functional Kernel',
    technologies: ['C++', 'C', 'RISC', 'Multithreading', 'Assembly'],
    details: [
      'Implemented a RISC-based kernel supporting time-sharing threads and context switching',
      'Built semaphore primitives and asynchronous preemption via timer and keyboard interrupts',
    ],
    url:'https://github.com/alexdegustitch/operating_system_kernel',
    image: '/img/personal-projects/mini-functional-kernel.png',
  },
];

export default personalProjectsData;
