import { useEffect, useState } from 'react';
import Icon from './Icon';
import MiniDemo from './MiniDemo';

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

    const sourceLink = (p) => p.sourceUrl || `${github}?tab=repositories`;

    return (
        <section id="work" data-nav="Work" className="section">
            <div className="section-head">
                <span className="kicker mono">02 · Selected work</span>
                <h2>Things I've built.</h2>
                <p className="lede">Click any card to open it — each one runs a little interactive demo of the thing itself.</p>
            </div>

            <div className="cards">
                {projects.map((p) => (
                    <button key={p.id} type="button" className="card" onClick={() => setSelected(p)}>
                        <span className="card-index mono">{p.number}</span>
                        <span className="card-status mono">{p.isConcept ? 'CONCEPT' : 'SHIPPED'}</span>
                        <h3>{p.title}</h3>
                        <p>{p.description}</p>
                        <span className="card-tags">
                            {p.tags.map((t) => <i key={t}>{t}</i>)}
                        </span>
                        <span className="card-open mono">Open <Icon name="arrow" size={14} /></span>
                    </button>
                ))}
            </div>

            {selected && (
                <div className="drawer-backdrop" onClick={(e) => { if (e.target === e.currentTarget) setSelected(null); }}>
                    <div className="drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
                        <header className="drawer-head">
                            <div>
                                <span className="kicker mono">{selected.number} · {selected.category}</span>
                                <h2 id="drawer-title">{selected.title}</h2>
                            </div>
                            <button type="button" className="icon-btn" aria-label="Close project" onClick={() => setSelected(null)}>
                                <Icon name="close" />
                            </button>
                        </header>

                        <div className="drawer-body">
                            <div className="drawer-demo">
                                <MiniDemo project={selected} />
                            </div>
                            <div className="drawer-info">
                                <div className="info-block">
                                    <h3>What it is</h3>
                                    <p>{selected.description}</p>
                                </div>
                                <div className="info-block">
                                    <h3>What I built</h3>
                                    <ul className="feature-list">
                                        {selected.features.map((f) => <li key={f}><Icon name="check" size={14} /> {f}</li>)}
                                    </ul>
                                </div>
                                {selected.outcome && (
                                    <div className="info-block">
                                        <h3>Outcome</h3>
                                        <p>{selected.outcome}</p>
                                    </div>
                                )}
                                <div className="info-block">
                                    <h3>Stack</h3>
                                    <span className="card-tags">
                                        {selected.tags.map((t) => <i key={t}>{t}</i>)}
                                    </span>
                                </div>
                                <div className="drawer-actions">
                                    <a className="btn" href={sourceLink(selected)} target="_blank" rel="noreferrer">Source <Icon name="external" size={15} /></a>
                                    {selected.liveUrl && <a className="btn ghost" href={selected.liveUrl} target="_blank" rel="noreferrer">Live demo <Icon name="external" size={15} /></a>}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}
