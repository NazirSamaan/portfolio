/* Content for the 5 reserve zones. Rendered into the glass side-panels.
   Each project carries an image so it shows what it does. */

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
        icon: '📡',
        color: '#3b82f6',
        title: 'Data Observatory',
        subtitle: 'Analytics & AI',
        position: [20, 12],
        heading: Math.PI * 0.25,
        body: [
            "Where I turn raw data into decisions people can act on — Power BI dashboards, Python analysis, process mining and AI."
        ],
        stack: ['Python', 'SQL', 'Power BI', 'Power Query', 'Process Mining', 'Machine Learning', 'Big Data Analytics'],
        projects: [
            {
                title: 'Power BI & Excel dashboards',
                image: 'images/projects/dashboard.svg',
                description: 'Interactive sales and KPI reporting built in Power BI, with Power Query and Excel handling the data prep.',
                features: ['KPI and sales dashboards', 'Power Query data cleaning', 'Automated refresh pipelines'],
                stack: ['Power BI', 'Power Query', 'Excel', 'SQL'],
                outcome: 'Gave the team dashboards they could read without a training session.'
            },
            {
                title: 'Teen phone addiction analysis',
                image: 'images/projects/dashboard.svg',
                description: 'Exploratory analysis of how screen time tracks against sleep, mood and school habits.',
                features: ['Screen-time trend charts', 'Usage vs. wellbeing comparisons', 'Dashboard for non-technical readers'],
                stack: ['Python', 'pandas', 'Power BI'],
                outcome: 'Turned a raw survey dataset into a readable dashboard.'
            },
            {
                title: 'Process mining analysis',
                image: 'images/projects/process.svg',
                description: 'Event logs turned into process maps to show where a workflow slows down or repeats.',
                features: ['Event-log process mapping', 'Bottleneck detection', 'Throughput comparison across paths'],
                stack: ['Celonis', 'ProM'],
                outcome: 'Made bottlenecks visible without reading raw logs.'
            },
            {
                title: 'Customer segmentation',
                image: 'portfolio/previews/hierarchical-clustering.png',
                description: 'Clustered customers from purchasing data and visualised each segment.',
                features: ['Customer clustering', 'Segment visualisation', 'Per-segment profiles'],
                stack: ['Python', 'scikit-learn'],
                outcome: 'Gave marketing a starting point instead of a wall of numbers.'
            },
            {
                title: 'EcoSense',
                image: 'images/projects/inventory.svg',
                description: 'An AI utility/OCR tracker for reading and logging meter readings.',
                features: ['OCR meter reading', 'AI-assisted logging', 'Usage tracking'],
                stack: ['Python', 'OCR', 'AI'],
                outcome: 'Automated meter reading and logging.'
            },
            {
                title: 'Algorithmic trading & analytics',
                image: 'images/projects/scatter.svg',
                description: 'Systems that pull market data, backtest signals, and surface the numbers that matter.',
                features: ['Market data pipelines', 'Signal backtesting', 'Reporting'],
                stack: ['Python', 'pandas'],
                outcome: 'Surfaced the signals that matter without the noise.'
            }
        ]
    },
    {
        id: 'sanctuary',
        icon: '🐊',
        color: '#10b981',
        title: 'Wildlife Sanctuary',
        subtitle: 'Field tech & IoT',
        position: [30, -6],
        heading: Math.PI * 0.6,
        body: [
            'My capstone work with the Forestry Department (Wildlife Division): building tools field teams actually use in the rainforest.'
        ],
        stack: ['Flutter', 'PHP', 'MySQL', 'ESP32-CAM', 'Edge Impulse'],
        projects: [
            {
                title: 'Brunei Go Online Apps (Wildlife)',
                image: 'images/projects/wildlife.svg',
                description: 'Capstone with the Forestry Department (Wildlife Division): a Flutter mobile app plus a PHP/MySQL web portal for logging GPS wildlife sightings in the field.',
                features: ['GPS wildlife sighting logging', 'Flutter mobile app', 'PHP/MySQL admin portal'],
                stack: ['Flutter', 'PHP', 'MySQL'],
                outcome: 'Field teams log sightings from their phones instead of paper.'
            },
            {
                title: 'ESP32-CAM & Edge Impulse',
                image: 'images/projects/wildlife.svg',
                description: 'Solar-powered camera-trap prototypes with on-device inference for wildlife detection.',
                features: ['Solar-powered camera traps', 'On-device inference', 'Wildlife detection'],
                stack: ['ESP32-CAM', 'Edge Impulse'],
                outcome: 'Prototype wildlife-detection camera traps.'
            }
        ]
    },
    {
        id: 'workshop',
        icon: '🔧',
        color: '#f59e0b',
        title: 'Dev Workshop',
        subtitle: 'Full-stack & IT infrastructure',
        position: [8, -20],
        heading: Math.PI * 0.9,
        body: [
            'The garage where the software and the servers both get fixed. Full-stack builds, plus hands-on IT infrastructure and troubleshooting.'
        ],
        stack: ['React', 'React Native', 'Flutter', 'PHP', 'MySQL', 'JavaScript'],
        projects: [
            {
                title: 'Full-stack builds',
                image: 'images/projects/orchid.svg',
                description: 'Web and mobile apps shipped end to end, from database schema to UI.',
                features: ['Web & mobile apps', 'Schema-to-UI delivery', 'Responsive interfaces'],
                stack: ['React', 'React Native', 'Flutter', 'PHP', 'MySQL', 'JavaScript'],
                outcome: 'Shipped working products end to end.'
            },
            {
                title: 'IT infrastructure',
                image: 'images/projects/inventory.svg',
                description: 'Hands-on setup, maintenance and troubleshooting of hardware, software and networks.',
                features: ['Hardware & software setup', 'Network troubleshooting', 'Asset tracking'],
                stack: ['Windows', 'Networking', 'Excel'],
                outcome: 'Kept the office running at Jabatan Bandaran.'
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
