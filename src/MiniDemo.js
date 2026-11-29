import { useState } from 'react';

/* Small interactive sandboxes shown inside a project's drawer.
   Each one is a real, clickable toy — not a screenshot. */

function ScatterDemo() {
    const [points, setPoints] = useState([
        { x: 18, y: 70 }, { x: 32, y: 52 }, { x: 45, y: 60 }, { x: 58, y: 34 },
        { x: 70, y: 44 }, { x: 82, y: 26 }
    ]);
    const add = (e) => {
        const svg = e.currentTarget;
        const rect = svg.getBoundingClientRect();
        const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
        const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
        setPoints((prev) => [...prev, { x, y }]);
    };
    return (
        <div className="demo">
            <div className="demo-head">
                <span className="demo-label">Click the plot to add a data point</span>
                <button type="button" className="demo-clear" onClick={() => setPoints([])}>clear</button>
            </div>
            <svg className="demo-scatter" viewBox="0 0 100 100" preserveAspectRatio="none" onClick={add} role="img" aria-label="Scatter plot. Click to add points.">
                <line x1="0" y1="90" x2="100" y2="90" />
                <line x1="0" y1="0" x2="0" y2="90" />
                {points.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r="3" className="dot" />)}
            </svg>
            <div className="demo-foot mono">{points.length} points · {points.length ? 'a cluster is forming' : 'empty plot'}</div>
        </div>
    );
}

function BarsDemo() {
    const values = [42, 68, 55, 80, 47, 63];
    const [selected, setSelected] = useState(null);
    const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return (
        <div className="demo">
            <div className="demo-head"><span className="demo-label">Tap a bar to inspect it</span></div>
            <div className="demo-bars">
                {values.map((v, i) => (
                    <button key={i} type="button" className="demo-bar-wrap"
                        onClick={() => setSelected(i === selected ? null : i)} aria-pressed={selected === i}>
                        <span className="demo-bar" style={{ height: `${v}%` }} />
                        <span className="demo-bar-label mono">{labels[i]}</span>
                    </button>
                ))}
            </div>
            <div className="demo-foot mono" aria-live="polite">
                {selected === null ? 'no selection' : `${labels[selected]} · ${values[selected]}% of target`}
            </div>
        </div>
    );
}

function StepsDemo() {
    const steps = ['Ingest event log', 'Map activities', 'Find bottlenecks', 'Suggest fixes'];
    const [step, setStep] = useState(0);
    return (
        <div className="demo">
            <ol className="demo-steps">
                {steps.map((s, i) => (
                    <li key={s} className={i < step ? 'done' : i === step ? 'active' : ''}>
                        <span className="mono">{String(i + 1).padStart(2, '0')}</span>{s}
                    </li>
                ))}
            </ol>
            <div className="demo-controls">
                <button type="button" className="btn small" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
                <span className="mono demo-status">{step + 1} / {steps.length}</span>
                <button type="button" className="btn small" disabled={step === steps.length - 1} onClick={() => setStep(step + 1)}>Next</button>
            </div>
        </div>
    );
}

function SimDemo({ title }) {
    const states = ['Draft', 'Submitted', 'Verified', 'Exported'];
    const [state, setState] = useState(0);
    const advance = () => setState((s) => Math.min(s + 1, states.length - 1));
    const reset = () => setState(0);
    return (
        <div className="demo">
            <div className="demo-head">
                <span className="demo-label">{title} — a field report</span>
                <button type="button" className="demo-clear" onClick={reset}>reset</button>
            </div>
            <div className="demo-track">
                {states.map((s, i) => (
                    <span key={s} className={i <= state ? 'on' : ''}>{s}</span>
                ))}
            </div>
            <div className="demo-controls">
                <button type="button" className="btn small" disabled={state === states.length - 1} onClick={advance}>Advance state</button>
                <span className="mono demo-status">status: {states[state]}</span>
            </div>
        </div>
    );
}

export default function MiniDemo({ project }) {
    if (project.visual === 'scatter') return <ScatterDemo />;
    if (project.visual === 'dashboard') return <BarsDemo />;
    if (project.visual === 'process') return <StepsDemo />;
    return <SimDemo title={project.title} />;
}
