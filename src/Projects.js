import { useEffect, useState } from 'react';
import Icon from './Icon';
import MiniDemo from './MiniDemo';

/* Projects as an index of rows. Clicking a row slides a live inspector
   pane in from the right — no centred modal, no uniform card grid. */

export default function Projects({ projects, github }) {
    const [selected, setSelected] = useState(null);

    useEffect(() => {
        if (!selected) return;
        const previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const onKey = (e) => { if (e.key === 'Escape') setSelected(null); };
        window.addEventListener('keydown', onKey);
        return () => {
            document.body.style.overflow = previous;
            window.removeEventListener('keydown', onKey);
        };
    }, [selected]);

    const source = (p) => p.sourceUrl || `${github}?tab=repositories`;

    return (
        <section id="work" data-nav="work" className="section">
            <div className="section-head">
                <span className="no mono">02</span>
                <h2>Selected work</h2>
                <p className="lede">An index of what I've built. Click a row to open the inspector.</p>
            </div>

            <p className="note mono">{'// shipped means it ran in production — concept means I built it to prove the approach'}</p>

            <div className="project-list">
                {projects.map((p) => (
                    <button key={p.id} type="button" className="project-row" onClick={() => setSelected(p)}>
                        <span className="idx mono">{p.number}</span>
                        <span className="proj-title">
                            <span className="status mono">{p.isConcept ? 'CONCEPT' : 'SHIPPED'}</span>
                            <h3>{p.title}</h3>
                        </span>
                        <p className="proj-desc">{p.description}</p>
                        <span className="open mono">open <Icon name="arrow" size={14} /></span>
                    </button>
                ))}
            </div>

            {selected && (
                <div className="inspector-backdrop" onClick={(e) => { if (e.target === e.currentTarget) setSelected(null); }}>
                    <aside className="inspector" role="dialog" aria-modal="true" aria-labelledby="inspector-title">
                        <header className="inspector-head">
                            <div>
                                <span className="no mono">{selected.number} · {selected.category}</span>
                                <h2 id="inspector-title">{selected.title}</h2>
                            </div>
                            <button type="button" className="icon-btn" aria-label="Close inspector" onClick={() => setSelected(null)}>
                                <Icon name="close" />
                            </button>
                        </header>

                        <div className="inspector-body">
                            <div className="inspector-demo"><MiniDemo project={selected} /></div>

                            <div className="info-block">
                                <h3>What it is</h3>
                                <p>{selected.description}</p>
                            </div>
                            {selected.outcome && (
                                <div className="info-block">
                                    <h3>Outcome</h3>
                                    <p>{selected.outcome}</p>
                                </div>
                            )}
                            <div className="info-block">
                                <h3>What I built</h3>
                                <ul className="feature-list">
                                    {selected.features.map((f) => <li key={f}><Icon name="check" size={14} /> {f}</li>)}
                                </ul>
                            </div>
                            <div className="info-block">
                                <h3>Stack</h3>
                                <span className="card-tags">
                                    {selected.tags.map((t) => <i key={t}>{t}</i>)}
                                </span>
                            </div>
                            <div className="inspector-actions">
                                <a className="btn" href={source(selected)} target="_blank" rel="noreferrer">Source <Icon name="external" size={15} /></a>
                                {selected.liveUrl && <a className="btn ghost" href={selected.liveUrl} target="_blank" rel="noreferrer">Live demo <Icon name="external" size={15} /></a>}
                            </div>
                        </div>
                    </aside>
                </div>
            )}
        </section>
    );
}
