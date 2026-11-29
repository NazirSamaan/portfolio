import { Fragment, lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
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

function Section({ id, no, title, lede, children }) {
    return (
        <section id={id} data-nav={id} className="section">
            <div className="section-head">
                <span className="no mono">{no}</span>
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

    useEffect(() => {
        const ids = ['home', 'about', 'work', 'skills', 'experience', 'contact'];
        const onScroll = () => {
            let current = 'home';
            for (const id of ids) {
                const el = document.getElementById(id);
                if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.35) current = id;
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

    const go = (id) => (e) => { e.preventDefault(); navigate(id); };

    const controls = (
        <>
            <button type="button" className="tool-btn mono" aria-pressed={reader} title="Reader mode" onClick={() => setReader(!reader)}>
                <Icon name="scan" size={15} />
                <span className="tool-btn-label">{reader ? 'Play' : 'Read'}</span>
            </button>
            <button type="button" className="icon-btn" aria-label={light ? 'Switch to dark theme' : 'Switch to light theme'} onClick={() => setLight(!light)}>
                <Icon name={light ? 'moon' : 'sun'} size={16} />
            </button>
            <button type="button" className="icon-btn" aria-label="Open terminal" onClick={() => setTerminal(true)}>
                <Icon name="terminal" size={16} />
            </button>
            <button type="button" className="kbd-btn mono" onClick={() => setPalette(true)}>⌘K</button>
        </>
    );

    const brand = (
        <a className="brand" href="#home" onClick={go('home')}>
            <span className="brand-mark" aria-hidden="true">NS</span>
            <span className="brand-name">Nazir Samaan</span>
        </a>
    );

    return (
        <div className="site">
            <aside className="rail">
                <div className="rail-brand">
                    {brand}
                    <p className="rail-role">{profile.role}</p>
                </div>

                <nav className="rail-nav" aria-label="Main">
                    {NAV.map((n, i) => (
                        <a key={n.id} href={`#${n.id}`} className={active === n.id ? 'active' : ''} onClick={go(n.id)}>
                            <span className="idx mono">{String(i + 1).padStart(2, '0')}</span>
                            <span>{n.label}</span>
                        </a>
                    ))}
                </nav>

                <div className="rail-meta">
                    <p><span className="k mono">LOC</span><span>{profile.location}</span></p>
                    <p><span className="k mono">STATUS</span><span>{profile.availability}</span></p>
                    <p><span className="k mono">EMAIL</span><a href={`mailto:${encodeURIComponent(profile.email)}`}>{profile.email}</a></p>
                    <p><span className="k mono">GITHUB</span><a href={github} target="_blank" rel="noreferrer">NazirSamaan <Icon name="external" size={12} /></a></p>
                </div>

                <div className="rail-tools">{controls}</div>
            </aside>

            <header className="mobile-header">
                {brand}
                <div className="mobile-tools">{controls}</div>
            </header>
            <nav className="mobile-nav" aria-label="Main">
                {NAV.map((n, i) => (
                    <a key={n.id} href={`#${n.id}`} className={active === n.id ? 'active' : ''} onClick={go(n.id)}>
                        <span className="idx mono">{String(i + 1).padStart(2, '0')}</span>{n.label}
                    </a>
                ))}
            </nav>

            <main className="canvas">
                {/* ---------- 00 · HERO ---------- */}
                <section id="home" data-nav="home" className={reader ? 'hero hero-reader' : 'hero'}>
                    <div className="hero-head">
                        <span className="no mono">00 · Index</span>
                        <span className="stamp mono">built by hand · no template</span>
                    </div>

                    <div className="hero-copy">
                        <span className="kicker mono"><span className="pulse" aria-hidden="true" /> {profile.availability}</span>
                        <h1 className="hero-name">{profile.firstName}<br />{profile.lastName}</h1>
                        <p className="hero-role">{profile.role}</p>
                        <p className="hero-tagline">{profile.tagline}</p>
                        <p className="hero-note mono">{'// currently: wildlife reporting app · data pipelines · a bit of Flutter'}</p>
                        <div className="hero-actions">
                            <a className="btn" href="#work" onClick={go('work')}>See my work <Icon name="down" size={16} /></a>
                            <a className="btn ghost" href="#contact" onClick={go('contact')}>Get in touch</a>
                        </div>
                    </div>

                    {!reader && (
                        <div className="hero-toy">
                            <div className="toy-frame">
                                <div className="toy-head">
                                    <span className="mono">desk_toy.exe</span>
                                    <button type="button" className="btn small" onClick={scatter}>Toss <Icon name="sparkle" size={14} /></button>
                                </div>
                                <div className="toy-stage">
                                    <DeskToy theme={light ? 'light' : 'dark'} />
                                </div>
                                <div className="toy-hint mono">drag · toss · it bounces</div>
                            </div>
                        </div>
                    )}

                    <div className="hero-foot">
                        <span className="mono">scroll ↓</span>
                        <span className="mono">{profile.location}</span>
                        <button type="button" className="mono hero-cmd" onClick={() => setPalette(true)}>⌘K — command</button>
                    </div>
                </section>

                {/* ---------- 01 · ABOUT ---------- */}
                <Section id="about" no="01" title="About" lede="Who I am, stated plainly.">
                    <div className="about-grid">
                        <div className="about-main">
                            <p className="about-statement">{profile.bio}</p>
                            <p className="about-extra">{profile.bioExtra}</p>
                        </div>
                        <div className="about-side">
                            {safeImageUrl(profile.aboutImage) && <img className="about-portrait" src={safeImageUrl(profile.aboutImage)} alt={`${profile.name} in graduation robes`} loading="lazy" />}
                            <dl className="facts">
                                <div><dt className="mono">based in</dt><dd>{profile.location}</dd></div>
                                <div><dt className="mono">focus</dt><dd>{profile.focus}</dd></div>
                                <div><dt className="mono">status</dt><dd>{profile.availability}</dd></div>
                            </dl>
                        </div>
                    </div>
                </Section>

                {/* ---------- 02 · WORK ---------- */}
                <Projects projects={projects} github={github} />

                {/* ---------- 03 · SKILLS ---------- */}
                <Section id="skills" no="03" title="Skills" lede="A technical index, not a cloud of pills.">
                    <table className="skill-table">
                        <thead>
                            <tr>
                                <th scope="col">#</th>
                                <th scope="col">Skill</th>
                                <th scope="col">Category</th>
                            </tr>
                        </thead>
                        <tbody>
                            {groupedSkills.map(([category, list]) => (
                                <Fragment key={category}>
                                    <tr className="skill-group"><td colSpan={3}>{category}</td></tr>
                                    {list.map((s, i) => (
                                        <tr key={s.id}>
                                            <td className="idx">{String(i + 1).padStart(2, '0')}</td>
                                            <td><span className="sym" aria-hidden="true">{s.symbol}</span> {s.name}</td>
                                            <td className="cat">{s.category}</td>
                                        </tr>
                                    ))}
                                </Fragment>
                            ))}
                        </tbody>
                    </table>
                </Section>

                {/* ---------- 04 · EXPERIENCE ---------- */}
                <Section id="experience" no="04" title="Experience" lede="Where I've worked, and the honest version of what I did.">
                    <div className="ledger">
                        {experience.map((item) => (
                            <article key={item.id} className="ledger-entry">
                                <div className="ledger-period mono">{item.period}</div>
                                <div className="ledger-body">
                                    <h3>{item.title}</h3>
                                    <p className="org">{item.organization}</p>
                                    {experienceParagraphs(item).map((para, i) => <p key={i}>{para}</p>)}
                                    {item.tags.length > 0 && (
                                        <span className="card-tags">{item.tags.slice(0, 6).map((t) => <i key={t}>{t}</i>)}</span>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>

                    <div className="background-block">
                        <h3 className="background-title mono">Background — education &amp; training</h3>
                        <ul className="credential-list">
                            {education.map((e) => (
                                <li key={e.id}>
                                    <span className="mono cred-period">{e.period}</span>
                                    <span className="cred-title">{e.title}</span>
                                    <span className="cred-org">{e.institution}</span>
                                </li>
                            ))}
                            {certifications.map((c) => (
                                <li key={c.id}>
                                    <span className="mono cred-period">{c.year}</span>
                                    <span className="cred-title">{c.title}</span>
                                    <span className="cred-org">{c.issuer}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </Section>

                {/* ---------- 05 · CONTACT ---------- */}
                <Section id="contact" no="05" title="Contact" lede="One click copies my email. Or write a message.">
                    <div className="contact-grid">
                        <div className="contact-intro">
                            <h3 className="contact-hl">Have a role or a project in mind?</h3>
                            <p>I'm open to software development and data analytics roles. Email is fastest.</p>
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
                            <div className="compose-bar mono"><span>new message</span><span>to · {profile.email}</span></div>
                            <ContactForm email={profile.email} />
                        </div>
                    </div>
                </Section>
            </main>

            <div className="colophon">
                <div className="colophon-head">
                    <span className="no mono">†</span>
                    <h3>Colophon</h3>
                </div>
                <div className="colophon-grid">
                    <p>Built by hand with <strong>React 19</strong> and <strong>plain CSS</strong> — no UI framework, no template. The hero toy is ~250 lines of canvas physics; the terminal and ⌘K palette are hand-rolled too.</p>
                    <p>Deploys automatically from <a href={github} target="_blank" rel="noreferrer">GitHub</a> to Pages on every push. The content lives in one data file, edited like a config.</p>
                    <p className="colophon-meta mono">last updated Nov 2026 · made in Brunei Darussalam · coffee: required</p>
                </div>
            </div>

            <footer className="footer">
                <div className="footer-inner">
                    <span className="mono">© {new Date().getFullYear()} {profile.name}</span>
                    <span className="mono">no CSS framework · no template</span>
                    <a href="#home" className="mono back-top" onClick={go('home')}>↑ top</a>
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
