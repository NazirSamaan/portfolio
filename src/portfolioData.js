const github = 'https://github.com/NazirSamaan';
const starterSkills = [
  ["Python", "Py", "#ffce54", "Data Analytics"],
  ["SQL", "▤", "#25c5ff", "Databases"],
  ["Power BI", "▥", "#f8c83b", "Data Analytics"],
  ["Excel", "X", "#28c88b", "Data Analytics"],
  ["Machine Learning", "✺", "#a78bfa", "Data Analytics"],
  ["Data Visualization", "▥", "#24c9ed", "Data Analytics"],
  ["HTML", "5", "#fa754a", "Web Development"],
  ["CSS", "3", "#528dff", "Web Development"],
  ["JavaScript", "JS", "#f5df4d", "Programming"],
  ["React", "⚛", "#5cd9f5", "Web Development"],
  ["PHP", "php", "#a5a7e9", "Programming"],
  ["Flutter", "◩", "#40c8ef", "Mobile Development"],
  ["Java", "♨", "#ff845d", "Programming"],
  ["MySQL", "my", "#e9ac51", "Databases"],
  ["Power Query", "PQ", "#46bd95", "Data Analytics"],
  ["Data Cleaning & Preparation", "↻", "#25c5ff", "Data Analytics"],
  ["GitHub", "⌘", "#e9f1fa", "Tools"],
  ["Software Testing (QA)", "QA", "#a78bfa", "Tools"]
];
const starterProjects = [
  { title: 'Wildlife Reporting Mobile App', category: 'Mobile App', tags: ['Flutter', 'PHP', 'MySQL'], visual: 'wildlife', number: '01', description: 'A Flutter app with a PHP/MySQL backend that field officers use to log wildlife sightings and incidents from their phones, plus an admin dashboard to review and export the reports.', outcome: 'Shipped and in use at the Forestry Department — field officers log sightings from their phones instead of paper, and the team reviews and exports reports from one admin panel.', features: ['Offline-friendly reporting for field officers', 'Admin dashboard to review and export reports', 'Workflow rebuilt from field officer feedback', 'Manual QA and release testing before each update'] },
  { title: 'Orchid Refrigerator E-Commerce', category: 'Web Development', tags: ['PHP', 'MySQL', 'Web Development'], visual: 'orchid', number: '02', description: 'A PHP/MySQL storefront for browsing refrigerator models, comparing specs, and adding items to a cart.', outcome: 'A working storefront built end to end — catalog, spec comparison, cart and admin panel — to show how a real PHP/MySQL shop fits together.', features: ['Catalog with search and model pages', 'Side-by-side spec comparison', 'Cart and checkout flow', 'Admin panel for products and stock'] },
  { title: 'Teen Phone Addiction Analysis', category: 'Data Analytics', tags: ['Python', 'Machine Learning', 'Data Analytics'], visual: 'dashboard', number: '03', description: 'An exploratory analysis of how screen time relates to sleep, mood and school habits, charted into a dashboard anyone can read.', outcome: 'Turned a raw survey dataset into a readable dashboard, so non-technical readers can see how screen time tracks against sleep and mood.', features: ['Screen-time trend charts', 'Usage vs. wellbeing comparisons', 'Dashboard aimed at non-technical readers'] },
  { title: 'Process Mining Analysis', category: 'Data Analytics', tags: ['Celonis', 'ProM', 'Data Analytics'], visual: 'process', number: '04', description: 'Turns event logs into process maps to show where a workflow slows down or repeats.', outcome: 'Mapped event logs into process flows and surfaced the bottlenecks, making it obvious where a workflow stalls without reading raw logs.', features: ['Event-log process mapping', 'Bottleneck detection', 'Throughput comparison across paths'] },
  { title: 'Customer Segmentation Analysis', category: 'Machine Learning', tags: ['Python', 'Clustering', 'Data Visualization'], visual: 'scatter', number: '05', description: 'Groups customers from purchasing data using clustering, then visualises each segment so it can be acted on.', outcome: 'Grouped customers into segments and visualised them, giving marketing a starting point instead of a wall of numbers.', features: ['Clustering of customer records', 'Segment visualisation', 'Per-segment profiles for targeting'] }
];

export const defaultContent = {
  profile: {...{
  "name": "Nazir Samaan",
  "firstName": "Nazir",
  "lastName": "Samaan",
  "role": "IT Analyst & Senior Developer",
  "tagline": "I keep the small systems a team actually depends on running — reporting apps, dashboards, e-commerce backends — and I write down how they work so the next person doesn't have to guess.",
  "aboutTitle": "Muhammad Nazir bin Samaan",
  "bio": "I'm an IT analyst and developer in Brunei, with a BSc in Computing (Data Analytics). I got into this the usual way: I needed a tool, nobody else was going to build it, so I built it myself. One spreadsheet inventory turned into apps, dashboards, and a fair amount of 'why is the server down again'.",
  "bioExtra": "These days I split my time between data work (Python, SQL, Power BI, Excel) and building things end to end (Flutter, PHP, MySQL, React). I've also done the unglamorous parts — IT support, meeting minutes, chasing up tasks — because that's what actually keeps a team moving.",
  "location": "Brunei Darussalam",
  "focus": "Data analytics, development & systems support",
  "email": "mdnazzzir@gmail.com",
  "phone": "+673 8228986",
  "availability": "Open to opportunities",
  "portrait": "https://github.com/NazirSamaan.png?size=600",
  "aboutImage": `${process.env.PUBLIC_URL || ""}/images/graduation.jpeg`
}, github},
  projects: starterProjects.map((p,i)=>({...p,id:'project-'+i,isConcept:i!==0,image:'',sourceUrl:'',liveUrl:''})),
  skills: starterSkills.map((s,i)=>({id:'skill-'+i,name:s[0],symbol:s[1],color:s[2],category:s[3]})),
  experience: [
  {
    "id": "forestry-2026",
    "title": "Application Developer (Intern)",
    "organization": "Forestry Department",
    "period": "January – June 2026",
    "description": "I built a Wildlife Management app and its admin panel using Flutter, PHP, and MySQL. I worked with field officers to understand their reporting needs, updated the workflows from their feedback, and tested changes before deployment.\n\nI also organised meetings, wrote minutes, and followed up on agreed tasks. Outside the development work, I joined crocodile monitoring and wildlife call responses, helped with humane trap setup, and delivered school safety briefings and digital learning materials.",
    "tags": ["Flutter", "PHP", "MySQL", "Software Testing", "Meeting Coordination", "Conservation"]
  },
  {
    "id": "bandaran-2018",
    "title": "IT Support (Intern)",
    "organization": "Jabatan Bandaran",
    "period": "April – June 2018",
    "description": "I helped staff set up computers and office equipment, installed updates and drivers, and troubleshot internet and Wi-Fi problems. I also assisted with cabling, printer maintenance, and meeting-room audio and video equipment.\n\nI built an Excel inventory using VLOOKUP and Pivot Tables to keep track of the department's hardware and software.",
    "tags": ["IT Support", "Excel", "VLOOKUP", "Pivot Tables", "Networking", "Asset Tracking"]
  }
],
  education: [
  {
    "id": "utb-2026",
    "title": "BSc (Hons) in Computing — Data Analytics",
    "institution": "Universiti Teknologi Brunei",
    "period": "2023 – 2026",
    "description": "Second Upper Class Honours. Capstone: a Wildlife Management mobile app and admin dashboard in Flutter, PHP and MySQL, to digitise wildlife tracking and incident reporting.",
    "tags": ["Data Analytics", "Second Upper Class Honours", "Capstone Project"]
  },
  {
    "id": "micronet-2022",
    "title": "Pearson BTEC Level 5 HND in Computing",
    "institution": "Micronet International College",
    "period": "2020 – 2022",
    "description": "Completed the Higher National Diploma in Computing with a Merit grade.",
    "tags": ["Computing", "Merit"]
  }
],
  certifications: [
  {
    "id": "coding-bn-2023",
    "title": "Coding.bn — Cohort 2",
    "issuer": "Authority for Info-communications Technology Industry (AITI)",
    "year": "February – August 2023",
    "description": "A six-month intensive program covering front-end and back-end development.",
    "url": "",
    "image": ""
  },
  {
    "id": "project-management-2026",
    "title": "The Importance of Project Management",
    "issuer": "de’ HERITAGE IT Services & Training Centre",
    "year": "2026",
    "description": "Certificate of Participation in project management training.",
    "url": "",
    "image": ""
  },
  {
    "id": "microsoft-training-2022",
    "title": "Microsoft Power Platform Training",
    "issuer": "AITI & InfoMars",
    "year": "March 2022",
    "description": "A two-day program covering Power Apps, Power Automate and Power BI.",
    "url": "",
    "image": ""
  }
],
  gallery: [], cv: {url:'',label:'Download CV'}
};
