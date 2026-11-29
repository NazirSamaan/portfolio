import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import Playground from './Playground';

let container;
let root;

beforeEach(() => {
    global.IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => root.render(<Playground />));
});

afterEach(() => {
    act(() => root.unmount());
    container.remove();
});

const click = (element) => act(() => element.dispatchEvent(new MouseEvent('click', { bubbles: true })));

test('renders the playground with five draggable faces', () => {
    expect(container.querySelectorAll('#playground')).toHaveLength(1);
    expect(container.querySelector('.pg-stage')).not.toBeNull();
    expect(container.querySelectorAll('.pg-face')).toHaveLength(5);
    expect(container.querySelectorAll('.pg-obj')).toHaveLength(8);
    expect(container.querySelector('#playground h2').textContent).toBe('Playground');
});

test('offers working shortcuts into the rest of the site', () => {
    const links = Array.from(container.querySelectorAll('.pg-widget a')).map((a) => a.getAttribute('href'));
    expect(links).toEqual(['#projects', '#contact', '#experience']);
    expect(container.querySelectorAll('.pg-dock a')).toHaveLength(3);
});

test('fidget mode toggles its pressed state', () => {
    const toggle = container.querySelector('.pg-fidget');
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(container.querySelector('.pg-stage').className).not.toContain('is-fidget');

    click(toggle);

    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    expect(container.querySelector('.pg-stage').className).toContain('is-fidget');

    click(toggle);

    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(container.querySelector('.pg-stage').className).not.toContain('is-fidget');
});

test('keeps every object focusable so it can be nudged from the keyboard', () => {
    container.querySelectorAll('.pg-obj').forEach((node) => {
        expect(node.getAttribute('tabindex')).toBe('0');
        expect(node.getAttribute('aria-label')).toBeTruthy();
    });
});
