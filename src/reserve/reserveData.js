/* Content for the 5 reserve zones. Rendered into the glass side-panels. */

export const profile = {
    name: 'Muhammad Nazir Bin Samaan',
    shortName: 'Nazir Samaan',
    role: 'Full-Stack Developer · IT/HSE Specialist',
    tagline: 'BSc (Hons) Computing (Data Analytics), Universiti Teknologi Brunei.',
    email: 'mdnazzzir@gmail.com',
    github: 'https://github.com/NazirSamaan',
    linkedin: 'https://www.linkedin.com/in/muhammad-nazir-bin-samaan',
    cv: 'NazirSamaan_CV.pdf'
};

export const zones = [
    {
        id: 'camp',
        icon: '⛺',
        color: '#2f9e6e',
        title: 'Base Camp',
        subtitle: 'About me',
        position: [0, 0],
        heading: 0,
        body: [
            "I'm a full-stack developer and IT/HSE specialist from Brunei, with a BSc (Hons) in Computing — Data Analytics from Universiti Teknologi Brunei.",
            "I got into this the usual way: I needed a tool, nobody else was going to build it, so I built it myself. One spreadsheet inventory turned into mobile apps, dashboards, and a fair amount of 'why is the server down again'.",
            "The rest of this reserve is my work — drive the rover onto each pad to read it, or use the fast-travel menu up top."
        ],
        facts: [
            ['Based in', 'Brunei Darussalam'],
            ['Focus', 'Full-stack development, data analytics, IT & HSE'],
            ['Status', 'Open to opportunities']
        ]
    },
    {
        id: 'observatory',
        icon: '🧰',
        color: '#3b82f6',
        title: 'Skills & Experience',
        subtitle: 'What I work with',
        position: [20, 12],
        heading: Math.PI * 0.25,
        body: [
            "Here's what I reach for day to day, and where I've applied it — two internships plus training like Coding.bn."
        ],
        skills: ['Python', 'SQL', 'Power BI', 'Power Query', 'Excel', 'Machine Learning', 'Data Visualization', 'Flutter', 'PHP', 'MySQL', 'React', 'React Native', 'JavaScript', 'HTML', 'CSS', 'Java', 'Process Mining', 'ESP32-CAM', 'Edge Impulse'],
        experience: [
            {
                period: 'Jan – Jun 2026',
                title: 'Application Developer (Intern)',
                org: 'Forestry Department — Wildlife Division',
                desc: 'Built the Wildlife Reporting Mobile App and its admin panel (Flutter, PHP, MySQL). Worked with field officers, iterated on their feedback, and tested changes before deployment.'
            },
            {
                period: 'Apr – Jun 2018',
                title: 'IT Support (Intern)',
                org: 'Jabatan Bandaran',
                desc: 'Set up computers and office equipment, troubleshot networks and Wi-Fi, and built an Excel asset inventory with VLOOKUP and Pivot Tables.'
            },
            {
                period: 'Feb – Aug 2023',
                title: 'Coding.bn — Cohort 2',
                org: 'AITI',
                desc: 'Six-month intensive program covering front-end and back-end development.'
            },
            {
                period: 'Mar 2022',
                title: 'Microsoft Power Platform Training',
                org: 'AITI & InfoMars',
                desc: 'Two-day program on Power Apps, Power Automate and Power BI.'
            }
        ]
    },
    {
        id: 'sanctuary',
        icon: '🎓',
        color: '#10b981',
        title: 'Education',
        subtitle: 'Education',
        position: [30, -6],
        heading: Math.PI * 0.6,
        body: ['Where I studied, and what came out of it.'],
        education: [
            {
                period: '2023 – 2026',
                title: 'BSc (Hons) in Computing — Data Analytics',
                org: 'Universiti Teknologi Brunei',
                desc: 'Second Upper Class Honours. Capstone: a Wildlife Management mobile app and admin dashboard (Flutter, PHP, MySQL).'
            },
            {
                period: '2020 – 2022',
                title: 'Pearson BTEC Level 5 HND in Computing',
                org: 'Micronet International College',
                desc: 'Completed the Higher National Diploma in Computing with a Merit grade.'
            },
            {
                period: '2017 – 2018',
                title: 'NTEC in Information Technology',
                org: 'IBTE Sultan Bolkiah Campus',
                desc: 'Foundation technical education in information technology.'
            }
        ]
    },
    {
        id: 'workshop',
        icon: '🔧',
        color: '#f59e0b',
        title: 'Dev Workshop',
        subtitle: 'Projects',
        position: [8, -20],
        heading: Math.PI * 0.9,
        body: ['Four projects I actually built — click any card to see what it does, what went into it, and what came out of it.'],
        stack: ['Flutter', 'PHP', 'MySQL', 'Python', 'Power BI', 'Celonis', 'ProM'],
        projects: [
            {
                title: 'Wildlife Reporting Mobile App',
                image: 'images/projects/wildlife.svg',
                link: 'https://github.com/NazirSamaan/Animalreport_Brunei',
                description: 'A Flutter app with a PHP/MySQL backend that field officers use to log wildlife sightings and incidents from their phones, plus an admin dashboard to review and export reports.',
                features: ['Offline-friendly reporting for field officers', 'Admin dashboard to review and export reports', 'Workflow rebuilt from field officer feedback', 'Manual QA and release testing before each update'],
                stack: ['Flutter', 'PHP', 'MySQL'],
                outcome: 'Shipped and in use at the Forestry Department — field officers log sightings from their phones instead of paper.'
            },
            {
                title: 'Orchid Refrigerator E-Commerce',
                image: 'images/projects/orchid.svg',
                link: 'https://github.com/NazirSamaan/WebsiteFashion',
                description: 'A PHP/MySQL storefront for browsing refrigerator models, comparing specs, and adding items to a cart.',
                features: ['Catalog with search and model pages', 'Side-by-side spec comparison', 'Cart and checkout flow', 'Admin panel for products and stock'],
                stack: ['PHP', 'MySQL'],
                outcome: 'A working storefront built end to end, showing how a real PHP/MySQL shop fits together.'
            },
            {
                title: 'Process Mining Analysis',
                image: 'images/projects/process.svg',
                link: 'https://github.com/NazirSamaan?tab=repositories',
                description: 'Turns event logs into process maps to show where a workflow slows down or repeats.',
                features: ['Event-log process mapping', 'Bottleneck detection', 'Throughput comparison across paths'],
                stack: ['Celonis', 'ProM'],
                outcome: 'Mapped event logs into process flows and surfaced the bottlenecks.'
            },
            {
                title: 'Customer Segmentation Analysis',
                image: 'portfolio/previews/hierarchical-clustering.png',
                link: 'https://github.com/NazirSamaan?tab=repositories',
                description: 'Groups customers from purchasing data using clustering, then visualises each segment so it can be acted on.',
                features: ['Clustering of customer records', 'Segment visualisation', 'Per-segment profiles for targeting'],
                stack: ['Python', 'Clustering', 'Data Visualization'],
                outcome: 'Gave marketing a starting point instead of a wall of numbers.'
            }
        ]
    },
    {
        id: 'trailhead',
        icon: '🏁',
        color: '#ef4444',
        title: 'Trailhead',
        subtitle: 'Credentials & contact',
        position: [-14, -10],
        heading: Math.PI * 1.2,
        body: ['The finish line — and the fastest ways to reach me.'],
        credentials: ['Microsoft PL-900', 'IOSH Managing Safely', 'AITI Coding.bn'],
        links: [
            ['GitHub', 'https://github.com/NazirSamaan'],
            ['LinkedIn', 'https://www.linkedin.com/in/muhammad-nazir-bin-samaan'],
            ['Email', 'mailto:mdnazzzir@gmail.com'],
            ['Download CV', 'NazirSamaan_CV.pdf']
        ]
    }
];
