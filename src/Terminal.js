import { useEffect, useRef, useState } from 'react';
import { copyText } from './copy';

/* A working little CLI. Commands navigate, switch themes, scatter the
   hero toy, and hide a few easter eggs. */

const WELCOME = [
    "Nazir's portfolio — type `help` for commands.",
    "Try `whoami`, `projects`, `play`, or `theme`."
];

export default function Terminal({ onClose, onNavigate, onToggleTheme, onScatter, email, name, role }) {
    const [lines, setLines] = useState([{ kind: 'sys', text: WELCOME[0] }, { kind: 'sys', text: WELCOME[1] }]);
    const [value, setValue] = useState('');
    const inputRef = useRef(null);
    const scrollRef = useRef(null);

    useEffect(() => {
        inputRef.current?.focus();
    }, []);

    useEffect(() => {
        const el = scrollRef.current;
        if (el?.scrollTo) el.scrollTo(0, el.scrollHeight);
    }, [lines]);

    const print = (text) => {
        const bits = String(text).split('\n');
        setLines((prev) => [...prev, ...bits.map((b) => ({ kind: 'out', text: b }))]);
    };

    const run = (raw) => {
        const input = raw.trim();
        setLines((prev) => [...prev, { kind: 'in', text: input }]);
        if (!input) return;

        const [cmd, ...rest] = input.split(/\s+/);
        const arg = rest.join(' ');

        switch (cmd.toLowerCase()) {
            case 'help':
                print(`available commands:
  help        list commands
  whoami      who is this person
  projects    jump to my work
  about       jump to about
  skills      jump to skills
  contact     jump to contact
  email       copy my email address
  theme       toggle light / dark
  play        toss the blocks
  ls          list the files in here
  clear       clear this screen`);
                break;
            case 'whoami':
                print(`${name}\n${role}`);
                break;
            case 'projects':
            case 'work':
                print('opening Selected work…'); onNavigate('work'); break;
            case 'about':
                print('opening About…'); onNavigate('about'); break;
            case 'skills':
                print('opening Skills…'); onNavigate('skills'); break;
            case 'contact':
                print('opening Contact…'); onNavigate('contact'); break;
            case 'email':
            case 'mail':
                copyText(email).then((ok) => print(ok ? `copied ${email} to your clipboard` : `email: ${email}`));
                break;
            case 'theme':
            case 'dark':
            case 'light':
                onToggleTheme(); print('theme toggled'); break;
            case 'play':
            case 'toss':
                onScatter(); print('enjoy the chaos'); break;
            case 'ls':
                print('about.md  projects/  skills.md  experience.md  contact.md  README.md');
                break;
            case 'cat':
                if (arg === 'README.md') print(`${name} — ${role}. This portfolio runs on React and a pile of coffee.`);
                else print(`cat: ${arg || ''}: no such file. try \`ls\``);
                break;
            case 'github':
                print('https://github.com/NazirSamaan');
                break;
            case 'clear':
                setLines([]); break;
            case 'sudo':
                print('Nazir is not in the sudoers file. This incident will be reported.');
                break;
            case 'coffee':
                print('☕ error: out of coffee. only tea. type `help`.');
                break;
            case 'konami':
                print('↑↑↓↓←→←→BA — nothing happened, and nothing will.');
                break;
            case 'exit':
            case 'quit':
                onClose(); break;
            default:
                print(`command not found: ${cmd}. type \`help\`.`);
        }
    };

    const submit = (e) => {
        e.preventDefault();
        run(value);
        setValue('');
    };

    return (
        <div className="terminal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
            <div className="terminal" role="dialog" aria-modal="true" aria-label="Command line">
                <header className="terminal-bar">
                    <span className="terminal-dots" aria-hidden="true"><i /><i /><i /></span>
                    <span className="mono">nazir@portfolio — zsh</span>
                    <button type="button" className="icon-btn" aria-label="Close terminal" onClick={onClose}><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"><path d="m6 6 12 12M18 6 6 18" /></svg></button>
                </header>
                <div className="terminal-body" ref={scrollRef} onClick={() => inputRef.current?.focus()}>
                    {lines.map((line, i) => (
                        <div key={i} className={`term-line ${line.kind}`}>
                            {line.kind === 'in' ? <span className="prompt mono">❯ </span> : line.kind === 'out' ? <span className="out-mark mono">· </span> : null}
                            {line.text || '\u00a0'}
                        </div>
                    ))}
                    <form onSubmit={submit} className="term-input">
                        <span className="prompt mono">❯ </span>
                        <input
                            ref={inputRef}
                            value={value}
                            onChange={(e) => setValue(e.target.value)}
                            aria-label="Terminal input"
                            autoCapitalize="off"
                            autoCorrect="off"
                            spellCheck="false"
                        />
                    </form>
                </div>
            </div>
        </div>
    );
}
