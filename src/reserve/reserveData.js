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
            ['Power BI & Excel dashboards', 'Sales, KPI and business-intelligence reporting with Power BI, Power Query and Excel.'],
            ['Teen phone addiction analysis', 'Explored how screen time tracks against sleep and mood, then charted it into a readable dashboard.'],
            ['Process mining analysis', 'Turned event logs into process maps to find where workflows stall (Celonis / ProM).'],
            ['Customer segmentation', 'Clustered customers from purchasing data with Python and visualised each segment.'],
            ['EcoSense', 'An AI utility/OCR tracker for reading and logging meter readings.'],
            ['Algorithmic trading & analytics', 'Systems that pull market data, backtest signals, and surface the numbers that matter.']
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
            ['Brunei Go Online Apps', 'A Flutter mobile app + PHP/MySQL web portal for logging GPS wildlife sightings in the field.'],
            ['ESP32-CAM & Edge Impulse', 'Solar-powered camera-trap prototypes and on-device inference for wildlife detection.']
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
            ['IT infrastructure', 'Hands-on setup, maintenance and troubleshooting experience at Jabatan Bandaran.'],
            ['Full-stack builds', 'Web and mobile apps shipped end to end, from schema to UI.']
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
        body: ['The finish line — and the fastest ways to reach me.']
        ,
        credentials: ['Microsoft PL-900', 'IOSH Managing Safely', 'AITI Coding.bn'],
        links: [
            ['GitHub', 'https://github.com/NazirSamaan'],
            ['LinkedIn', 'https://www.linkedin.com/in/muhammad-nazir-bin-samaan'],
            ['Email', 'mailto:mdnazzzir@gmail.com'],
            ['Download CV', 'NazirSamaan_CV.pdf']
        ]
    }
];
