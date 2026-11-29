import { useEffect, useRef, useState } from 'react';

/* The hero desk toy: tech-stack blocks you can grab, drag and toss.
   Plain canvas physics — gravity, walls, a floor, and simple
   rectangle collisions. No animation library. */

const BLOCKS = [
    { id: 'react', label: 'React' },
    { id: 'sql', label: 'SQL' },
    { id: 'python', label: 'Python' },
    { id: 'flutter', label: 'Flutter' },
    { id: 'php', label: 'PHP' },
    { id: 'excel', label: 'Excel' },
    { id: 'powerbi', label: 'Power BI' },
    { id: 'js', label: 'JavaScript' },
    { id: 'mysql', label: 'MySQL' },
    { id: 'java', label: 'Java' }
];

const ACCENT = new Set(['react', 'sql', 'excel']);

const GRAVITY = 1500;
const RESTITUTION = 0.42;
const FRICTION = 0.985;
const MAX_DT = 1 / 30;

function makeBlock(def, index, w, h) {
    const cols = 4;
    const width = Math.max(72, def.label.length * 12 + 26);
    const height = 58;
    const x = 28 + (index % cols) * (width + 16) + (index % 2) * 8;
    const y = 20 + Math.floor(index / cols) * (height + 14);
    return {
        ...def,
        x, y,
        w: width, h: height,
        vx: 0, vy: 0,
        accent: ACCENT.has(def.id),
        rest: false
    };
}

function computePalette() {
    const root = getComputedStyle(document.documentElement);
    const pick = (name, fallback) => root.getPropertyValue(name).trim() || fallback;
    const isDark = root.getPropertyValue('--bg').trim().includes('20') === false;
    return {
        paper: pick('--paper', '#fdfcf8'),
        bg: pick('--bg', '#f5f4ef'),
        ink: pick('--ink', '#141311'),
        muted: pick('--muted', '#6f6b62'),
        accent: pick('--accent', '#c64b2e'),
        accentInk: pick('--accent-ink', '#fff6f0'),
        shadow: isDark ? 'rgba(0,0,0,.5)' : 'rgba(20,19,17,.18)',
        border: pick('--line', 'rgba(20,19,17,.2)')
    };
}

export default function DeskToy({ theme }) {
    const canvasRef = useRef(null);
    const [noContext, setNoContext] = useState(false);
    const stateRef = useRef({ blocks: [], drag: null, raf: 0, w: 0, h: 0, last: 0, trail: [] });

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) { setNoContext(true); return () => {}; }

        const state = stateRef.current;
        const palette = computePalette();

        let raf = 0;
        let last = performance.now();
        let w = 0;
        let h = 0;
        let blocks = [];

        const resize = () => {
            const rect = canvas.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = Math.max(rect.width, 280);
            h = Math.max(rect.height, 300);
            canvas.width = w * dpr;
            canvas.height = h * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            if (!blocks.length) blocks = BLOCKS.map((def, i) => makeBlock(def, i, w, h));
        };

        const scatter = () => {
            blocks.forEach((b) => {
                b.vx = (Math.random() - 0.5) * 900;
                b.vy = -Math.random() * 700 - 150;
            });
        };

        const pick = (mx, my) => {
            for (let i = blocks.length - 1; i >= 0; i--) {
                const b = blocks[i];
                if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) return b;
            }
            return null;
        };

        const onPointerDown = (e) => {
            const rect = canvas.getBoundingClientRect();
            const b = pick(e.clientX - rect.left, e.clientY - rect.top);
            if (!b) return;
            canvas.setPointerCapture(e.pointerId);
            state.drag = {
                b,
                ox: e.clientX - rect.left - b.x,
                oy: e.clientY - rect.top - b.y,
                trail: [{ x: b.x, y: b.y, t: performance.now() }]
            };
            b.vx = b.vy = 0;
        };

        const onPointerMove = (e) => {
            const drag = state.drag;
            if (!drag) return;
            const rect = canvas.getBoundingClientRect();
            const nx = e.clientX - rect.left - drag.ox;
            const ny = e.clientY - rect.top - drag.oy;
            drag.b.x = nx;
            drag.b.y = ny;
            drag.trail.push({ x: nx, y: ny, t: performance.now() });
            if (drag.trail.length > 6) drag.trail.shift();
        };

        const onPointerUp = (e) => {
            const drag = state.drag;
            if (!drag) return;
            const t = drag.trail;
            if (t.length >= 2) {
                const first = t[0];
                const last = t[t.length - 1];
                const dt = (last.t - first.t) / 1000;
                if (dt > 0.008) {
                    drag.b.vx = ((last.x - first.x) / dt) * 0.9;
                    drag.b.vy = ((last.y - first.y) / dt) * 0.9;
                }
            }
            if (canvas.hasPointerCapture?.(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
            state.drag = null;
        };

        const step = (now) => {
            const dt = Math.min((now - last) / 1000, MAX_DT);
            last = now;

            for (const b of blocks) {
                if (state.drag?.b === b) continue;
                b.vy += GRAVITY * dt;
                b.vx *= Math.pow(FRICTION, dt * 60);
                b.x += b.vx * dt;
                b.y += b.vy * dt;

                if (b.x < 0) { b.x = 0; b.vx = Math.abs(b.vx) * RESTITUTION; }
                if (b.x + b.w > w) { b.x = w - b.w; b.vx = -Math.abs(b.vx) * RESTITUTION; }
                if (b.y < 0) { b.y = 0; b.vy = Math.abs(b.vy) * RESTITUTION; }
                if (b.y + b.h > h) { b.y = h - b.h; b.vy = -Math.abs(b.vy) * RESTITUTION; b.vx *= 0.96; }
            }

            // rectangle vs rectangle, one pass with a couple of iterations
            for (let iter = 0; iter < 2; iter++) {
                for (let i = 0; i < blocks.length; i++) {
                    for (let j = i + 1; j < blocks.length; j++) {
                        const a = blocks[i];
                        const b = blocks[j];
                        const dx = (b.x + b.w / 2) - (a.x + a.w / 2);
                        const dy = (b.y + b.h / 2) - (a.y + a.h / 2);
                        const ox = (a.w + b.w) / 2 - Math.abs(dx);
                        const oy = (a.h + b.h) / 2 - Math.abs(dy);
                        if (ox <= 0 || oy <= 0) continue;

                        if (ox < oy) {
                            const push = ox * (dx > 0 ? -1 : 1);
                            if (state.drag?.b === a) { b.x -= push; }
                            else if (state.drag?.b === b) { a.x += push; }
                            else { a.x += push / 2; b.x -= push / 2; }
                            if (dx > 0) { const v = a.vx; a.vx = b.vx; b.vx = v; }
                        } else {
                            const push = oy * (dy > 0 ? -1 : 1);
                            if (state.drag?.b === a) { b.y -= push; }
                            else if (state.drag?.b === b) { a.y += push; }
                            else { a.y += push / 2; b.y -= push / 2; }
                            if (dy > 0) { const v = a.vy; a.vy = b.vy; b.vy = v; }
                        }
                    }
                }
            }

            draw();
            raf = requestAnimationFrame(step);
        };

        const draw = () => {
            ctx.clearRect(0, 0, w, h);
            for (const b of blocks) {
                ctx.save();
                ctx.fillStyle = palette.shadow;
                ctx.fillRect(b.x + 3, b.y + 4, b.w, b.h);
                ctx.fillStyle = b.accent ? palette.accent : palette.paper;
                ctx.fillRect(b.x, b.y, b.w, b.h);
                ctx.strokeStyle = palette.ink;
                ctx.lineWidth = 2;
                ctx.strokeRect(b.x, b.y, b.w, b.h);
                ctx.fillStyle = b.accent ? palette.accentInk : palette.ink;
                ctx.font = '600 13px "JetBrains Mono", ui-monospace, monospace';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
                ctx.restore();
            }
        };

        const onScatter = () => scatter();

        resize();
        canvas.addEventListener('pointerdown', onPointerDown);
        canvas.addEventListener('pointermove', onPointerMove);
        canvas.addEventListener('pointerup', onPointerUp);
        canvas.addEventListener('pointercancel', onPointerUp);
        window.addEventListener('desk-toy:scatter', onScatter);
        window.addEventListener('resize', resize);

        raf = requestAnimationFrame(step);

        return () => {
            cancelAnimationFrame(raf);
            canvas.removeEventListener('pointerdown', onPointerDown);
            canvas.removeEventListener('pointermove', onPointerMove);
            canvas.removeEventListener('pointerup', onPointerUp);
            canvas.removeEventListener('pointercancel', onPointerUp);
            window.removeEventListener('desk-toy:scatter', onScatter);
            window.removeEventListener('resize', resize);
        };
    }, [theme]);

    if (noContext) {
        return (
            <div className="toy-fallback" aria-hidden="true">
                {BLOCKS.map((b, i) => (
                    <span key={b.id} className={i % 3 === 0 ? 'toy-chip accent' : 'toy-chip'}>{b.label}</span>
                ))}
            </div>
        );
    }

    return <canvas ref={canvasRef} className="toy-canvas" aria-label="A draggable pile of technology blocks. Click and toss them around." />;
}
