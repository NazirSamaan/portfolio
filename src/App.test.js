import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

// jsdom has no WebGL and Jest can't parse three's ESM build. A manual factory
// keeps the import alive so we can assert HUD / fast-travel / panel behaviour.
jest.mock('three', () => ({}));

let container;
let root;

beforeEach(() => {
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

test('renders the reserve canvas and five fast-travel zones', () => {
    expect(container.querySelector('.reserve-canvas')).not.toBeNull();
    expect(container.querySelectorAll('.travel')).toHaveLength(5);
});

test('opening a fast-travel zone shows its panel', () => {
    click(container.querySelectorAll('.travel')[1]);
    expect(container.querySelector('.reserve-panel')).not.toBeNull();
    expect(container.querySelector('.reserve-panel').textContent).toContain('Skills & Experience');
});

test('the panel can be closed', () => {
    click(container.querySelectorAll('.travel')[1]);
    click(container.querySelector('.panel-close'));
    expect(container.querySelector('.reserve-panel')).toBeNull();
});
