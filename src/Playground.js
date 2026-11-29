import { useCallback, useEffect, useRef, useState } from 'react';
import './Playground.css';

/* The halftone friends. Positions are percentages of the stage. */
const FACES = [
    { id: 'red', label: 'Red face', l: 5, t: 30, size: 148, rotate: -8, colors: ['#ff8a6b', '#e0301e', '#8f0d05'] },
    { id: 'blue', label: 'Blue face', l: 21, t: 76, size: 168, rotate: 6, colors: ['#8fc4ff', '#2f6fe0', '#0f3178'] },
    { id: 'yellow', label: 'Yellow face', l: 66, t: 78, size: 132, rotate: -5, colors: ['#ffe9a3', '#f2b41c', '#9c6600'] },
    { id: 'purple', label: 'Purple face', l: 79, t: 80, size: 128, rotate: 8, colors: ['#dcb0ff', '#8b3fd6', '#45127a'] },
    { id: 'green', label: 'Green face', l: 91, t: 82, size: 140, rotate: -6, colors: ['#a3f5c4', '#18a862', '#045f34'] }
];

const INSET = 8;

function Sparkle() {
    return (
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" />
        </svg>
    );
}

export default function Playground() {
    const [fidget, setFidget] = useState(false);
    const stageRef = useRef(null);
    const nodes = useRef({});
    const drag = useRef(null);
    const didMove = useRef(false);
    const topZ = useRef(20);
    const reduceMotion = useRef(false);

    useEffect(() => {
        reduceMotion.current = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || false;
    }, []);

    const clamp = (value, min, max) => (min > max ? (min + max) / 2 : Math.min(max, Math.max(min, value)));

    const read = (node, prop) => parseFloat(node.style.getPropertyValue(prop)) || 0;

    const write = (node, prop, value) => node.style.setProperty(prop, Math.round(value) + 'px');

    /* How far a node may travel before it leaves the stage. */
    const limits = useCallback((node) => {
        const stage = stageRef.current;
        if (!stage) return { minX: 0, maxX: 0, minY: 0, maxY: 0 };
        const box = stage.getBoundingClientRect();
        const dx = read(node, '--dx');
        const dy = read(node, '--dy');
        const r = node.getBoundingClientRect();
        return {
            minX: box.left + INSET - (r.left - dx),
            maxX: box.right - INSET - (r.right - dx),
            minY: box.top + INSET - (r.top - dy),
            maxY: box.bottom - INSET - (r.bottom - dy)
        };
    }, []);

    const onPointerDown = (event) => {
        if (event.button !== undefined && event.button !== 0) return;
        if (event.target.closest('a, button')) return;

        const node = event.currentTarget;
        drag.current = {
            node,
            id: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            originX: read(node, '--dx'),
            originY: read(node, '--dy'),
            bounds: limits(node)
        };
        didMove.current = false;
        node.setPointerCapture?.(event.pointerId);
        node.classList.add('pg-dragging');
        node.style.zIndex = String(++topZ.current);
    };

    const onPointerMove = (event) => {
        const state = drag.current;
        if (!state || event.pointerId !== state.id) return;

        const dx = event.clientX - state.startX;
        const dy = event.clientY - state.startY;
        if (Math.abs(dx) > 3 || Math.abs(dy) > 3) didMove.current = true;

        write(state.node, '--dx', clamp(state.originX + dx, state.bounds.minX, state.bounds.maxX));
        write(state.node, '--dy', clamp(state.originY + dy, state.bounds.minY, state.bounds.maxY));
    };

    const onPointerUp = (event) => {
        const state = drag.current;
        if (!state || event.pointerId !== state.id) return;
        state.node.classList.remove('pg-dragging');
        if (state.node.hasPointerCapture?.(state.id)) state.node.releasePointerCapture(state.id);
        drag.current = null;
    };

    /* Arrow keys nudge the focused object, so this is not mouse-only. */
    const onKeyDown = (event) => {
        const node = event.currentTarget;
        const step = event.shiftKey ? 48 : 12;
        const delta = {
            ArrowLeft: [-step, 0], ArrowRight: [step, 0],
            ArrowUp: [0, -step], ArrowDown: [0, step]
        }[event.key];

        if (!delta) return;
        event.preventDefault();
        const bounds = limits(node);
        write(node, '--dx', clamp(read(node, '--dx') + delta[0], bounds.minX, bounds.maxX));
        write(node, '--dy', clamp(read(node, '--dy') + delta[1], bounds.minY, bounds.maxY));
    };

    const bounce = (event) => {
        if (didMove.current || reduceMotion.current) return;
        const node = event.currentTarget;
        node.classList.remove('pg-boing');
        void node.offsetWidth;
        node.classList.add('pg-boing');
        window.setTimeout(() => node.classList.remove('pg-boing'), 600);
    };

    const scatter = () => {
        Object.values(nodes.current).forEach((node) => {
            if (!node) return;
            const bounds = limits(node);
            node.classList.add('pg-settling');
            write(node, '--dx', bounds.minX + Math.random() * (bounds.maxX - bounds.minX));
            write(node, '--dy', bounds.minY + Math.random() * (bounds.maxY - bounds.minY));
            window.setTimeout(() => node.classList.remove('pg-settling'), 640);
        });
    };

    /* Keep everything inside the stage when the window is resized. */
    useEffect(() => {
        const onResize = () => {
            Object.values(nodes.current).forEach((node) => {
                if (!node) return;
                const bounds = limits(node);
                write(node, '--dx', clamp(read(node, '--dx'), bounds.minX, bounds.maxX));
                write(node, '--dy', clamp(read(node, '--dy'), bounds.minY, bounds.maxY));
            });
        };
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
    }, [limits]);

    const bind = (id) => (node) => { nodes.current[id] = node; };

    const objectProps = (id, label) => ({
        ref: bind(id),
        tabIndex: 0,
        role: 'group',
        'aria-label': label,
        onPointerDown,
        onPointerMove,
        onPointerUp,
        onPointerCancel: onPointerUp,
        onKeyDown,
        onDragStart: (event) => event.preventDefault()
    });

    return (
        <section id="playground" data-nav="Playground" className="section">
            <div className="pg-head">
                <div className="section-heading">
                    <span className="section-index">05</span>
                    <div>
                        <h2>Playground</h2>
                        <p>Small experiments. Drag things around — click a face to make it bounce.</p>
                    </div>
                </div>
                <div className="pg-controls">
                    <button type="button" className="pg-ghost" onClick={scatter}>Scatter</button>
                    <button
                        type="button"
                        className="pg-fidget"
                        aria-pressed={fidget}
                        onClick={() => setFidget((on) => !on)}
                    >
                        <Sparkle />
                        Fidget mode
                    </button>
                </div>
            </div>

            <div className={`pg-stage${fidget ? ' is-fidget' : ''}`} ref={stageRef}>

                <article className="pg-obj pg-window" style={{ '--l': '27%', '--t': '10%', '--r': '-6deg' }} {...objectProps('window', 'Code window')}>
                    <div className="pg-titlebar">
                        <span className="pg-dots" aria-hidden="true"><i /><i /><i /></span>
                        <span className="pg-url">stack.js</span>
                    </div>
                    <pre className="pg-code" aria-hidden="true">
                        <code>
                            <span className="pg-line"><span className="k">const</span> stack = [<span className="s">'React'</span>, <span className="s">'SQL'</span>];</span>
                            <span className="pg-line"><span className="k">const</span> tools = [<span className="s">'Python'</span>, <span className="s">'Node'</span>];</span>
                            <span className="pg-line"><span className="c">{'// always learning something'}</span></span>
                            <span className="pg-line"><span className="k">export default</span> Nazir;</span>
                        </code>
                    </pre>
                </article>

                <aside className="pg-obj pg-widget" style={{ '--l': '62%', '--t': '44%', '--r': '3deg' }} {...objectProps('widget', 'Quick links')}>
                    <div className="pg-widget-head">
                        <span>Jump to</span>
                        <em>3</em>
                    </div>
                    <ul>
                        <li><a href="#projects"><span>Selected work</span><i>Open</i></a></li>
                        <li><a href="#contact"><span>Get in touch</span><i>Open</i></a></li>
                        <li><a href="#experience"><span>Experience</span><i>Open</i></a></li>
                    </ul>
                </aside>

                <div className="pg-obj pg-dock" style={{ '--l': '7%', '--t': '62%', '--r': '-4deg' }} {...objectProps('dock', 'Shortcuts')}>
                    <a href="#projects" aria-label="Projects">
                        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></svg>
                    </a>
                    <a href="#about" aria-label="About">
                        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-6.5 8-6.5S20 17 20 21" /></svg>
                    </a>
                    <a href="#contact" aria-label="Contact">
                        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3.5 6.5 8.5 6 8.5-6" /></svg>
                    </a>
                </div>

                {FACES.map((face) => (
                    <div
                        key={face.id}
                        className="pg-obj pg-face"
                        style={{
                            '--l': `${face.l}%`,
                            '--t': `${face.t}%`,
                            '--s': `${face.size}px`,
                            '--r': `${face.rotate}deg`,
                            '--c1': face.colors[0],
                            '--c2': face.colors[1],
                            '--c3': face.colors[2]
                        }}
                        {...objectProps(face.id, face.label)}
                        onClick={bounce}
                    >
                        <span className="pg-eyes" aria-hidden="true">
                            <i className="e1" /><i className="e2" /><i className="m" />
                        </span>
                    </div>
                ))}
            </div>
        </section>
    );
}
