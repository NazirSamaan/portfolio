import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

jest.mock('./portfolioStore', () => ({
    usePortfolioContent: () => ({ content: require('./portfolioValidation').normalizeContent(require('./portfolioData').defaultContent) })
}));

let container;
let root;

beforeAll(() => {
    // jsdom has no 2d canvas; DeskToy falls back to static chips.
    HTMLCanvasElement.prototype.getContext = jest.fn(() => null);
});

beforeEach(() => {
    localStorage.clear();
    global.IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => root.render(<App />));
});
afterEach(() => {
    act(() => root.unmount());
    container.remove();
});

const click = (element) => act(() => element.dispatchEvent(new MouseEvent('click', { bubbles: true })));

const typeInto = (input, value) => {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    setter.call(input, value);
    act(() => input.dispatchEvent(new Event('input', { bubbles: true })));
};

const submit = (form) => act(() => form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));

test('renders the name, role and all five projects', () => {
    expect(container.querySelector('.hero-name').textContent).toContain('Nazir');
    expect(container.querySelector('.hero-role').textContent).toContain('Software Developer');
    expect(container.querySelectorAll('.project-row')).toHaveLength(5);
    expect(container.textContent).toContain('Wildlife Reporting Mobile App');
    expect(container.textContent).toContain('Customer Segmentation Analysis');
});

test('clicking a project opens the inspector with its outcome', () => {
    click(container.querySelector('.project-row'));

    expect(container.querySelector('.inspector')).not.toBeNull();
    expect(container.querySelector('.inspector').textContent).toContain('Outcome');
    expect(container.querySelector('.inspector').textContent).toContain('Forestry Department');
});

test('reader mode swaps the toy for a plain intro', () => {
    expect(container.querySelector('.hero-toy')).not.toBeNull();
    expect(container.querySelector('.hero-reader')).toBeNull();

    click(container.querySelector('.tool-btn'));

    expect(container.querySelector('.hero-reader')).not.toBeNull();
    expect(container.querySelector('.hero-toy')).toBeNull();
});

test('opens the terminal and answers whoami', () => {
    click(container.querySelector('[aria-label="Open terminal"]'));

    expect(container.querySelector('.terminal')).not.toBeNull();

    const input = container.querySelector('[aria-label="Terminal input"]');
    typeInto(input, 'whoami');
    submit(container.querySelector('.term-input'));

    expect(container.querySelector('.terminal-body').textContent).toContain('Nazir Samaan');
    expect(container.querySelector('.terminal-body').textContent).toContain('Software Developer');
});

test('opens the command palette with cmd+k', () => {
    act(() => {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true, bubbles: true }));
    });

    expect(container.querySelector('.palette')).not.toBeNull();
    expect(container.querySelector('.palette').textContent).toContain('Go to Selected work');
    expect(container.querySelector('.palette').textContent).toContain('Switch to');
});

test('copying the email shows a toast', async () => {
    await act(async () => {
        click(container.querySelector('.copy-email'));
        await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(container.querySelector('.toast')).not.toBeNull();
    expect(container.querySelector('.toast').textContent).toContain('mdnazzzir');
});
