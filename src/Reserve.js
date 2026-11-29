import { useEffect, useRef, useState } from 'react';
import Reserve3D from './reserve/Reserve3D';
import { zones, profile } from './reserve/reserveData';
import './reserve/Reserve.css';

export default function Reserve() {
    const mountRef = useRef(null);
    const thumbRef = useRef(null);
    const engineRef = useRef(null);
    const speedoRef = useRef(null);
    const dotRef = useRef(null);
    const boostRef = useRef(null);
    const [zoneId, setZoneId] = useState(null);
    const [webglError, setWebglError] = useState(false);
    const [menuOpen, setMenuOpen] = useState(true);
    const [selectedProject, setSelectedProject] = useState(null);
    const [maximized, setMaximized] = useState(false);
    const asset = (path) => `${process.env.PUBLIC_URL || ''}/${path}`;

    useEffect(() => {
        let engine = null;
        try {
            engine = new Reserve3D(mountRef.current, {
                onZone: (id) => setZoneId(id),
                onZoneExit: (id) => {
                    setZoneId((cur) => (cur === id ? null : cur));
                    setSelectedProject(null);
                }
            });
            engineRef.current = engine;
        } catch (err) {
            setWebglError(true);
        }
        return () => {
            engine?.dispose();
            engineRef.current = null;
        };
    }, []);

    // drive the HUD (speedometer + minimap dot) straight from the engine
    useEffect(() => {
        let raf;
        const loop = () => {
            const t = engineRef.current?.getTelemetry?.();
            if (t) {
                if (speedoRef.current) speedoRef.current.textContent = String(Math.round(Math.abs(t.speed) * 3.5));
                if (dotRef.current) { dotRef.current.setAttribute('cx', t.x); dotRef.current.setAttribute('cy', t.z); }
                if (boostRef.current) boostRef.current.hidden = !t.boost;
            }
            raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(raf);
    }, []);

    const jump = (i) => {
        const z = zones[i];
        engineRef.current?.teleport(z.id);
        setZoneId(z.id);
    };

    // number keys 1–5 fast-travel
    useEffect(() => {
        const onKey = (e) => {
            if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;
            const i = parseInt(e.key, 10) - 1;
            if (i >= 0 && i < zones.length) jump(i);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const zone = zones.find((z) => z.id === zoneId);
    const close = () => { setZoneId(null); setSelectedProject(null); };

    const pause = () => {
        engineRef.current?.setPaused(true);
        setMenuOpen(true);
    };
    const resume = () => {
        engineRef.current?.setPaused(false);
        setMenuOpen(false);
    };

    // Escape toggles the pause menu
    useEffect(() => {
        const onKey = (e) => {
            if (e.key === 'Escape') {
                setMenuOpen((open) => {
                    engineRef.current?.setPaused(!open);
                    return !open;
                });
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);

    const joyStart = (e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        applyJoy(e);
    };
    const applyJoy = (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        let dx = (e.clientX - cx) / (rect.width / 2);
        let dy = (e.clientY - cy) / (rect.height / 2);
        const len = Math.hypot(dx, dy);
        if (len > 1) { dx /= len; dy /= len; }
        engineRef.current?.setJoystick(dx, -dy);
        if (thumbRef.current) thumbRef.current.style.transform = `translate(${dx * 26}px, ${-dy * 26}px)`;
    };
    const joyEnd = () => {
        engineRef.current?.clearJoystick();
        if (thumbRef.current) thumbRef.current.style.transform = 'translate(0,0)';
    };

    return (
        <div className="reserve">
            <div className="reserve-canvas" ref={mountRef} />

            {webglError && (
                <div className="reserve-fallback">
                    WebGL isn't available in this browser, so the 3D diorama can't start.
                    Use the fast-travel menu below to open each section instead.
                </div>
            )}

            <header className="reserve-hud">
                <div className="hud-title">
                    <span className="hud-kicker">Borneo Tech Reserve</span>
                    <span className="hud-sub">drive onto a pad · or jump</span>
                </div>
                <nav className="hud-travel" aria-label="Fast travel">
                    {zones.map((z, i) => (
                        <button key={z.id} type="button" className={`travel ${zoneId === z.id ? 'active' : ''}`} onClick={() => jump(i)}>
                            <span className="travel-ico" aria-hidden="true">{z.icon}</span>
                            <span className="travel-label">{z.title}</span>
                            <kbd>{i + 1}</kbd>
                        </button>
                    ))}
                </nav>
                <button type="button" className="pause-btn" onClick={pause} aria-label="Pause">⏸</button>
            </header>

            <div className="reserve-hint" aria-hidden="true">
                <span>WASD / arrows — drive</span>
                <span>shift — boost</span>
                <span>1–5 — jump</span>
            </div>

            <svg className="minimap" viewBox="-20 -26 56 44" aria-hidden="true">
                <circle cx="0" cy="0" r="34" className="mm-island" />
                {zones.map((z) => (
                    <circle key={z.id} cx={z.position[0]} cy={z.position[1]} r="1.7" className="mm-pad" style={{ fill: z.color }} />
                ))}
                <circle ref={dotRef} cx="0" cy="0" r="1.2" className="mm-dot" />
            </svg>

            <div className="speedo">
                <span className="speedo-val" ref={speedoRef}>0</span>
                <span className="speedo-unit">km/h</span>
                <span className="speedo-boost" ref={boostRef} hidden>BOOST</span>
            </div>

            {zone && (
                <aside className="reserve-panel" role="dialog" aria-label={zone.title}>
                    <button type="button" className="panel-close" onClick={close} aria-label="Close panel">×</button>
                    <span className="panel-kicker" style={{ color: zone.color }}>{zone.icon} {zone.subtitle}</span>
                    <h2>{zone.title}</h2>
                    {zone.id === 'camp' && <p className="panel-name">{profile.name} — {profile.role}</p>}
                    {zone.body.map((p, i) => <p key={i}>{p}</p>)}

                    {zone.facts && (
                        <dl className="panel-facts">
                            {zone.facts.map(([k, v]) => (
                                <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
                            ))}
                        </dl>
                    )}
                    {zone.skills && <div className="panel-stack">{zone.skills.map((s) => <span key={s}>{s}</span>)}</div>}
                    {zone.experience && (
                        <ul className="panel-experience">
                            {zone.experience.map((e) => (
                                <li key={e.title}>
                                    <span className="exp-period">{e.period}</span>
                                    <b>{e.title}</b>
                                    <span className="exp-org">{e.org}</span>
                                    <p>{e.desc}</p>
                                </li>
                            ))}
                        </ul>
                    )}
                    {zone.education && (
                        <ul className="panel-experience">
                            {zone.education.map((e) => (
                                <li key={e.title}>
                                    <span className="exp-period">{e.period}</span>
                                    <b>{e.title}</b>
                                    <span className="exp-org">{e.org}</span>
                                    <p>{e.desc}</p>
                                </li>
                            ))}
                        </ul>
                    )}
                    {zone.stack && <div className="panel-stack">{zone.stack.map((s) => <span key={s}>{s}</span>)}</div>}
                    {zone.projects && (
                        <ul className="panel-projects">
                            {zone.projects.map((p) => (
                                <li key={p.title}>
                                    <button type="button" className="project-open" onClick={() => { setSelectedProject({ ...p, zone: zone.title }); setMaximized(false); }}>
                                        {p.image && <img className="project-thumb" src={asset(p.image)} alt="" loading="lazy" />}
                                        <span className="project-open-body">
                                            <b>{p.title}</b>
                                            <span className="project-desc">{p.description}</span>
                                            <em>view details ↗</em>
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                    {zone.credentials && (
                        <ul className="panel-creds">{zone.credentials.map((c) => <li key={c}>✓ {c}</li>)}</ul>
                    )}
                    {zone.links && (
                        <div className="panel-links">
                            {zone.links.map(([label, href]) => (
                                <a key={label} href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{label} ↗</a>
                            ))}
                        </div>
                    )}
                </aside>
            )}

            {selectedProject && (
                <div className={`detail-backdrop${maximized ? ' maximized' : ''}`} onClick={() => { setSelectedProject(null); setMaximized(false); }}>
                    <div className={`project-detail${maximized ? ' maximized' : ''}`} role="dialog" aria-modal="true" aria-label={selectedProject.title} onClick={(e) => e.stopPropagation()}>
                        <button type="button" className="detail-max" onClick={() => setMaximized((m) => !m)} aria-label={maximized ? 'Restore size' : 'Maximize'}>
                            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                {maximized
                                    ? <path d="M9 4v3H6M15 4v3h3M9 20v-3H6M15 20v-3h3" />
                                    : <path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3" />}
                            </svg>
                            {maximized ? 'Restore' : 'Maximize'}
                        </button>
                        <button type="button" className="detail-close" onClick={() => { setSelectedProject(null); setMaximized(false); }} aria-label="Close project details">×</button>
                        <span className="detail-zone">{selectedProject.zone}</span>
                        <h2>{selectedProject.title}</h2>
                        {selectedProject.image && <img className="detail-img" src={asset(selectedProject.image)} alt={selectedProject.title} />}
                        <p className="detail-desc">{selectedProject.description}</p>
                        {selectedProject.features && (
                            <div className="detail-block">
                                <h3>What I built</h3>
                                <ul className="detail-list">{selectedProject.features.map((f) => <li key={f}>{f}</li>)}</ul>
                            </div>
                        )}
                        {selectedProject.outcome && (
                            <div className="detail-block">
                                <h3>Outcome</h3>
                                <p>{selectedProject.outcome}</p>
                            </div>
                        )}
                        {selectedProject.stack && (
                            <div className="detail-block">
                                <h3>Stack</h3>
                                <div className="panel-stack">{selectedProject.stack.map((s) => <span key={s}>{s}</span>)}</div>
                            </div>
                        )}
                        {selectedProject.link && (
                            <a className="detail-link" href={selectedProject.link} target="_blank" rel="noreferrer">View project ↗</a>
                        )}
                    </div>
                </div>
            )}

            <div className="reserve-joystick"
                onPointerDown={joyStart}
                onPointerMove={applyJoy}
                onPointerUp={joyEnd}
                onPointerCancel={joyEnd}>
                <div className="joy-base"><span className="joy-thumb" ref={thumbRef} /></div>
            </div>

            {menuOpen && (
                <div className="menu-backdrop" onClick={resume}>
                    <div className="menu" role="dialog" aria-modal="true" aria-label="Start screen">
                        <span className="menu-kicker">Borneo Tech Reserve</span>
                        <h1>{profile.name}</h1>
                        <p className="menu-sub">{profile.role} — a playable 3D portfolio. Drive the rover between the five pads.</p>

                        <button type="button" className="start-prompt" onClick={resume}>
                            <span className="start-pulse">▸ CLICK TO START</span>
                        </button>

                        <div className="menu-controls">
                            <h2>Controls</h2>
                            <ul>
                                <li><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> / arrows — drive &amp; steer</li>
                                <li><kbd>Shift</kbd> boost</li>
                                <li><kbd>1</kbd>–<kbd>5</kbd> fast travel · <kbd>Esc</kbd> pause</li>
                                <li>mobile — joystick to drive</li>
                            </ul>
                        </div>

                        <div className="menu-jump">
                            <span className="menu-jump-label">or jump straight to a section</span>
                            {zones.map((z, i) => (
                                <button key={z.id} type="button" onClick={(e) => { e.stopPropagation(); resume(); jump(i); }}>
                                    {z.icon} {z.title}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
