import { useEffect, useMemo, useRef, useState } from 'react';
import Icon from './Icon';

/* Cmd+K palette — type to filter a flat list of actions, arrow keys to
   move, Enter to run. */

export default function Palette({ open, onClose, actions }) {
    const [query, setQuery] = useState('');
    const [index, setIndex] = useState(0);
    const inputRef = useRef(null);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return actions;
        return actions.filter((a) => (a.label + ' ' + a.group).toLowerCase().includes(q));
    }, [actions, query]);

    useEffect(() => {
        if (!open) return;
        setQuery('');
        setIndex(0);
        inputRef.current?.focus();
    }, [open]);

    useEffect(() => { setIndex(0); }, [query]);

    if (!open) return null;

    const run = (action) => {
        action.run();
        onClose();
    };

    const onKeyDown = (e) => {
        if (e.key === 'ArrowDown') { e.preventDefault(); setIndex((i) => Math.min(i + 1, filtered.length - 1)); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); setIndex((i) => Math.max(i - 1, 0)); }
        else if (e.key === 'Enter') { e.preventDefault(); if (filtered[index]) run(filtered[index]); }
        else if (e.key === 'Escape') { e.preventDefault(); onClose(); }
    };

    return (
        <div className="palette-backdrop" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
            <div className="palette" role="dialog" aria-modal="true" aria-label="Command palette">
                <div className="palette-input">
                    <Icon name="search" size={16} />
                    <input
                        ref={inputRef}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={onKeyDown}
                        placeholder="Type a command or search…"
                        aria-label="Search commands"
                    />
                    <kbd className="mono">esc</kbd>
                </div>
                <ul className="palette-list" role="listbox">
                    {filtered.length === 0 && <li className="palette-empty">Nothing for “{query}”.</li>}
                    {filtered.map((a, i) => (
                        <li key={a.id} role="option" aria-selected={i === index}
                            className={i === index ? 'selected' : ''}
                            onMouseEnter={() => setIndex(i)}
                            onClick={() => run(a)}>
                            <span className="palette-ico">{a.icon || <Icon name="arrow" size={16} />}</span>
                            <span className="palette-label">{a.label}</span>
                            <span className="palette-group mono">{a.group}</span>
                        </li>
                    ))}
                </ul>
                <footer className="palette-foot mono">
                    <span><kbd>↑↓</kbd> move</span>
                    <span><kbd>↵</kbd> run</span>
                    <span><kbd>esc</kbd> close</span>
                </footer>
            </div>
        </div>
    );
}
