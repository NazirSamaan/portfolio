import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import Terminal from './Terminal';

let container;
let root;
let props;

beforeEach(() => {
    global.IS_REACT_ACT_ENVIRONMENT = true;
    props = {
        onClose: jest.fn(),
        onNavigate: jest.fn(),
        onToggleTheme: jest.fn(),
        onScatter: jest.fn(),
        email: 'me@example.com',
        name: 'Nazir Samaan',
        role: 'Software Developer'
    };
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => root.render(<Terminal {...props} />));
});

afterEach(() => {
    act(() => root.unmount());
    container.remove();
});

const typeInto = (input, value) => {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    setter.call(input, value);
    act(() => input.dispatchEvent(new Event('input', { bubbles: true })));
};

const run = (command) => {
    const input = container.querySelector('[aria-label="Terminal input"]');
    typeInto(input, command);
    act(() => container.querySelector('.term-input').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
};

test('whoami prints the name and role', () => {
    run('whoami');
    const body = container.querySelector('.terminal-body').textContent;
    expect(body).toContain('Nazir Samaan');
    expect(body).toContain('Software Developer');
});

test('help lists the available commands', () => {
    run('help');
    const body = container.querySelector('.terminal-body').textContent;
    expect(body).toContain('whoami');
    expect(body).toContain('theme');
    expect(body).toContain('clear');
});

test('theme toggles the theme', () => {
    run('theme');
    expect(props.onToggleTheme).toHaveBeenCalledTimes(1);
});

test('projects navigates to work', () => {
    run('projects');
    expect(props.onNavigate).toHaveBeenCalledWith('work');
});

test('play tosses the blocks', () => {
    run('play');
    expect(props.onScatter).toHaveBeenCalledTimes(1);
});

test('unknown commands are reported politely', () => {
    run('fly');
    expect(container.querySelector('.terminal-body').textContent).toContain('command not found');
});
