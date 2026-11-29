import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePortfolioContent } from './portfolioStore';
import { safeUrl, safeImageUrl } from './portfolioValidation';
import { experienceParagraphs } from './experienceCopy';
import { copyText } from './copy';
import './App.css';
import Icon from './Icon';
import DeskToy from './DeskToy';
import Projects from './Projects';
import Terminal from './Terminal';
import Palette from './Palette';
import ContactForm from './ContactForm';

const Admin = lazy(() => import('./admin/Admin'));

const NAV = [
    { id: 'about', label: 'About' },
    { id: 'work', label: 'Work' },
    { id: 'skills', label: 'Skills' },
    { id: 'experience', label: 'Experience' },
    { id: 'contact', label: 'Contact' }
];

function Kicker({ children }) {
    return <span className="kicker mono">{children}</span>;
}

function Section({ id, index, title, lede, children }) {
    return (
        <section id={id} data-nav={id} className="section">
            <div className="section-head">
                <Kicker>{index} · {title}</Kicker>
                <h2>{title}</h2>
                {lede && <p className="lede">{lede}</p>}
            </div>
            {children}
        </section>
    );
}

export default function App() {
    const { content } = usePortfolioContent();
    const { profile, projects, skills, experience, education, certifications, cv } = content;
    const github = safeUrl(profile.github) || 'https://github.com';
    const cvUrl = safeUrl(cv.url) || `${process.env.PUBLIC_URL || ''}/NazirSamaan_CV.pdf`;

    const [light, setLight] = useState(() => {
        try {
            const saved = localStorage.getItem('portfolio-theme');
            if (saved === 'light' || saved === 'dark') return saved === 'light';
        } catch { /* storage may be unavailable */ }
        return !window.matchMedia?.('(prefers-color-scheme: dark)')?.matches;
    });
    const [reader, setReader] = useState(false);
    const [terminal, setTerminal] = useState(false);
    const [palette, setPalette] = useState(false);
    const [active, setActive] = useState('home');
    const [toast, setToast] = useState('');
    const toastTimer = useRef(null);

    useEffect(() => {
        document.documentElement.dataset.theme = light ? 'light' : 'dark';
        try { localStorage.setItem('portfolio-theme', light ? 'light' : 'dark'); } catch { /* keep toggle usable */ }
    }, [light]);

    const notify = useCallback((text) => {
        setToast(text);
        clearTimeout(toastTimer.current);
        toastTimer.current = setTimeout(() => setToast(''), 2200);
    }, []);

    const navigate = useCallback((id) => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, []);

    const scatter = useCallback(() => {
        window.dispatchEvent(new CustomEvent('desk-toy:scatter'));
    }, []);

    const copyEmail = useCallback(async () => {
        const ok = await copyText(profile.email);
        notify(ok ? 'Email copied to clipboard' : profile.email);
    }, [profile.email, notify]);

    /* highlight the section currently on screen */
    useEffect(() => {
        const ids = ['home', 'about', 'work', 'skills', 'experience', 'education', 'contact'];
        const onScroll = () => {
            let current = 'home';
            for (const id of ids) {
                const el = document.getElementById(id);
                if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.4) current = id;
            }
            setActive(current);
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    // global keyboard shortcuts
    useEffect(() => {
        const onKey = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                setPalette((v) => !v);
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);

    const actions = useMemo(() => [
        { id: 'work', label: 'Go to Selected work', group: 'Navigate', icon: <Icon name="arrow" size={16} />, run: () => navigate('work') },
        { id: 'about', label: 'Go to About', group: 'Navigate', icon: <Icon name="arrow" size={16} />, run: () => navigate('about') },
        { id: 'skills', label: 'Go to Skills', group: 'Navigate', icon: <Icon name="arrow" size={16} />, run: () => navigate('skills') },
        { id: 'experience', label: 'Go to Experience', group: 'Navigate', icon: <Icon name="arrow" size={16} />, run: () => navigate('experience') },
        { id: 'contact', label: 'Go to Contact', group: 'Navigate', icon: <Icon name="arrow" size={16} />, run: () => navigate('contact') },
        { id: 'theme', label: light ? 'Switch to dark' : 'Switch to light', group: 'Theme', icon: <Icon name={light ? 'moon' : 'sun'} size={16} />, run: () => setLight(!light) },
        { id: 'reader', label: reader ? 'Turn off reader mode' : 'Turn on reader mode', group: 'Theme', icon: <Icon name="scan" size={16} />, run: () => setReader(!reader) },
        { id: 'terminal', label: 'Open terminal', group: 'Tools', icon: <Icon name="terminal" size={16} />, run: () => setTerminal(true) },
        { id: 'play', label: 'Toss the blocks', group: 'Tools', icon: <Icon name="sparkle" size={16} />, run: scatter },
        { id: 'email', label: 'Copy email address', group: 'Tools', icon: <Icon name="mail" size={16} />, run: copyEmail },
        { id: 'github', label: 'Open GitHub', group: 'Links', icon: <Icon name="github" size={16} />, run: () => window.open(github, '_blank', 'noopener') }
    ], [light, reader, navigate, scatter, copyEmail, github]);

    const groupedSkills = useMemo(() => {
        const map = {};
        skills.forEach((s) => {
            (map[s.category] || (map[s.category] = [])).push(s);
        });
        return Object.entries(map);
    }, [skills]);

    return (
        <div className="site">
            <header className="header">
                <a className="brand" href="#home" onClick={(e) => { e.preventDefault(); navigate('home'); }}>
                    <span className="brand-mark" aria-hidden="true">NS</span>
                    <span className="brand-name">Nazir Samaan</span>
                </a>

                <nav className="nav" aria-label="Main navigation">
                    {NAV.map((n) => (
                        <a key={n.id} href={`#${n.id}`} className={active === n.id ? 'active' : ''}
                            onClick={(e) => { e.preventDefault(); navigate(n.id); }}>{n.label}</a>
                    ))}
                </nav>

                <div className="nav-actions">
                    <button type="button" className="tool-btn mono" aria-pressed={reader} title="Reader mode"
                        onClick={() => setReader(!reader)}>
                        <Icon name="scan" size={16} />
                        <span className="tool-btn-label">{reader ? 'Play' : 'Read'}</span>
                    </button>
                    <button type="button" className="icon-btn" aria-label={light ? 'Switch to dark theme' : 'Switch to light theme'}
                        onClick={() => setLight(!light)}>
                        <Icon name={light ? 'moon' : 'sun'} size={17} />
                    </button>
                    <button type="button" className="icon-btn" aria-label="Open terminal" onClick={() => setTerminal(true)}>
                        <Icon name="terminal" size={17} />
                    </button>
                    <button type="button" className="kbd-btn mono" onClick={() => setPalette(true)}>
                        ⌘K
                    </button>
                </div>
            </header>

            <main>
                {/* ---------- HERO ---------- */}
                {reader ? (
                    <section id="home" data-nav="home" className="hero hero-reader">
                        <Kicker>{profile.availability}</Kicker>
                        <h1 className="hero-name">{profile.name}</h1>
                        <p className="hero-role">{profile.role}</p>
                        <p className="hero-tagline">{profile.tagline}</p>
                        <div className="hero-actions">
                            <a className="btn" href="#work" onClick={(e) => { e.preventDefault(); navigate('work'); }}>See my work <Icon name="down" size={16} /></a>
                            <a className="btn ghost" href="#contact" onClick={(e) => { e.preventDefault(); navigate('contact'); }}>Get in touch</a>
                        </div>
                    </section>
                ) : (
                    <section id="home" data-nav="home" className="hero">
                        <div className="hero-copy">
                            <Kicker><span className="pulse" aria-hidden="true" /> {profile.availability}</Kicker>
                            <h1 className="hero-name">{profile.firstName}<br />{profile.lastName}</h1>
                            <p className="hero-role">{profile.role}</p>
                            <p className="hero-tagline">{profile.tagline}</p>
                            <div className="hero-actions">
                                <a className="btn" href="#work" onClick={(e) => { e.preventDefault(); navigate('work'); }}>See my work <Icon name="down" size={16} /></a>
                                <a className="btn ghost" href="#contact" onClick={(e) => { e.preventDefault(); navigate('contact'); }}>Get in touch</a>
                            </div>
                            <div className="hero-meta mono">
                                <span><Icon name="pin" size={14} /> {profile.location}</span>
                                <span><Icon name="mail" size={14} /> {profile.email}</span>
                            </div>
                        </div>

                        <div className="hero-toy">
                            <div className="toy-frame">
                                <div className="toy-head">
                                    <span className="mono">desk_toy.exe</span>
                                    <button type="button" className="btn small" onClick={scatter}>Toss <Icon name="sparkle" size={14} /></button>
                                </div>
                                <div className="toy-stage">
                                    <DeskToy theme={light ? 'light' : 'dark'} />
                                </div>
                                <div className="toy-hint mono">drag the blocks · they fall &amp; bounce</div>
                            </div>
                        </div>
                    </section>
                )}

                {/* ---------- ABOUT ---------- */}
                <Section id="about" index="01" title="About me" lede="The short version, told straight.">
                    <div className="about-grid">
                        <div className="about-portrait">
                            {safeImageUrl(profile.aboutImage) && <img src={safeImageUrl(profile.aboutImage)} alt={`${profile.name} in graduation robes`} loading="lazy" />}
                        </div>
                        <div className="about-copy">
                            <h3>{profile.aboutTitle}</h3>
                            <p>{profile.bio}</p>
                            <p>{profile.bioExtra}</p>
                            <ul className="facts">
                                <li><span className="mono fact-k">based in</span><span>{profile.location}</span></li>
                                <li><span className="mono fact-k">focus</span><span>{profile.focus}</span></li>
                                <li><span className="mono fact-k">status</span><span>{profile.availability}</span></li>
                            </ul>
                        </div>
                    </div>
                </Section>

                {/* ---------- WORK ---------- */}
                <Projects projects={projects} github={github} />

                {/* ---------- SKILLS ---------- */}
                <Section id="skills" index="03" title="Skills" lede="What I reach for, most days.">
                    <div className="skill-groups">
                        {groupedSkills.map(([category, list]) => (
                            <div key={category} className="skill-group">
                                <h3 className="mono">{category}</h3>
                                <ul className="skill-chips">
                                    {list.map((s) => <li key={s.id} className="skill-chip mono">{s.name}</li>)}
                                </ul>
                            </div>
                        ))}
                    </div>
                </Section>

                {/* ---------- EXPERIENCE ---------- */}
                <Section id="experience" index="04" title="Experience" lede="Places I've actually worked, and what I did there.">
                    <div className="roles">
                        {experience.map((item) => (
                            <article key={item.id} className="role">
                                <div className="role-meta">
                                    <span className="mono role-period">{item.period}</span>
                                    <h3>{item.title}</h3>
                                    <p className="role-org">{item.organization}</p>
                                </div>
                                <div className="role-body">
                                    {experienceParagraphs(item).map((para, i) => <p key={i}>{para}</p>)}
                                    {item.tags.length > 0 && (
                                        <span className="card-tags">{item.tags.slice(0, 6).map((t) => <i key={t}>{t}</i>)}</span>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                </Section>

                {/* ---------- EDUCATION ---------- */}
                <Section id="education" index="05" title="Education & training" lede="The paper trail.">
                    <div className="edu-list">
                        {education.map((item) => (
                            <article key={item.id} className="edu-card">
                                <span className="mono edu-period">{item.period}</span>
                                <h3>{item.title}</h3>
                                <p className="role-org">{item.institution}</p>
                                <p>{item.description}</p>
                            </article>
                        ))}
                        {certifications.map((item) => (
                            <article key={item.id} className="edu-card cert">
                                <span className="mono edu-period">{item.year}</span>
                                <h3>{item.title}</h3>
                                <p className="role-org">{item.issuer}</p>
                                <p>{item.description}</p>
                            </article>
                        ))}
                    </div>
                </Section>

                {/* ---------- CONTACT ---------- */}
                <Section id="contact" index="06" title="Get in touch" lede="The fastest way to reach me is email — one click, it's copied.">
                    <div className="contact-grid">
                        <div className="contact-aside">
                            <button type="button" className="copy-email" onClick={copyEmail}>
                                <span className="copy-email-ico"><Icon name="mail" size={20} /></span>
                                <span className="copy-email-text">
                                    <small className="mono">EMAIL</small>
                                    <b>{profile.email}</b>
                                </span>
                                <span className="copy-email-action mono"><Icon name="copy" size={15} /> copy</span>
                            </button>
                            <div className="contact-links">
                                <a href={github} target="_blank" rel="noreferrer"><Icon name="github" size={16} /> GitHub</a>
                                <a href="https://www.linkedin.com/in/muhammad-nazir-bin-samaan" target="_blank" rel="noopener noreferrer"><Icon name="linkedin" size={16} /> LinkedIn</a>
                                {profile.phone && <a href={`tel:${profile.phone.replace(/[^+0-9]/g, '')}`}><Icon name="phone" size={16} /> {profile.phone}</a>}
                                {cvUrl && <a href={cvUrl} target="_blank" rel="noopener noreferrer"><Icon name="external" size={16} /> CV</a>}
                            </div>
                        </div>
                        <div className="contact-form-wrap">
                            <ContactForm email={profile.email} />
                        </div>
                    </div>
                </Section>
            </main>

            <footer className="footer">
                <div className="footer-inner">
                    <span className="mono">© {new Date().getFullYear()} {profile.name}</span>
                    <span className="mono">built by hand · no template</span>
                    <a href="#home" className="mono back-top" onClick={(e) => { e.preventDefault(); navigate('home'); }}>↑ top</a>
                </div>
            </footer>

            {terminal && (
                <Terminal
                    onClose={() => setTerminal(false)}
                    onNavigate={navigate}
                    onToggleTheme={() => setLight(!light)}
                    onScatter={scatter}
                    email={profile.email}
                    name={profile.name}
                    role={profile.role}
                />
            )}

            <Palette open={palette} onClose={() => setPalette(false)} actions={actions} />

            {toast && <div className="toast mono" role="status">{toast}</div>}

            <Suspense fallback={null}>
                <AdminRoute />
            </Suspense>
        </div>
    );
}

function AdminRoute() {
    const [route, setRoute] = useState(() => window.location.hash);
    useEffect(() => {
        const change = () => setRoute(window.location.hash);
        window.addEventListener('hashchange', change);
        return () => window.removeEventListener('hashchange', change);
    }, []);
    const isAdmin = route === '#/admin';
    return isAdmin ? <Admin /> : null;
}
