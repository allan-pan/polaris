import { state } from '../state';
import { applyCSSVar, applyCSSClass, applyCSSState } from '../state/css';

import { el, toggleChild } from '../../utility/el';
import { cleanString } from '../../utility/cleanString';

import './index.css';

const BREAKPOINTS = [
  { name: 'xs', maxWidth: 550 },
  { name: 'sm', maxWidth: 700 },
  { name: 'md', maxWidth: 900 },
  { name: 'lg', maxWidth: 1100 },
  { name: 'xl', maxWidth: 1600 }
];

const getBreakpoint = (width) => {
  const match = BREAKPOINTS.find((bp) => width <= bp.maxWidth);
  return match ? match.name : 'xxl';
};

const resizeListeners = [];

const layoutElement = el('div', { className: 'layout' });
const tileElement = el('div', { className: 'layout-tile' });
const dividerElement = el('div', { className: 'layout-divider' });

const renderArea = () => {
  toggleChild(layoutElement, dividerElement, state.current.theme.layout.divider.size > 0);
  toggleChild(layoutElement, tileElement, state.current.tile.show);

  document.body.appendChild(layoutElement);

  let pendingFrame = null;

  const resize = new ResizeObserver((entries) => {
    const lastEntry = entries[entries.length - 1];
    if (!lastEntry) {
      return;
    }

    const width = lastEntry.contentRect.width;
    if (pendingFrame !== null) {
      cancelAnimationFrame(pendingFrame);
    }

    pendingFrame = requestAnimationFrame(() => {
      pendingFrame = null;
      const nextBreakpoint = getBreakpoint(width);
      const breakpointClass = `is-layout-breakpoint-${nextBreakpoint}`;
      if (state.current.layout.breakpoint !== nextBreakpoint || !document.documentElement.classList.contains(breakpointClass)) {
        state.current.layout.breakpoint = nextBreakpoint;
        applyCSSClass('layout.breakpoint');
      }
      resizeListeners.forEach((listener) => listener());
    });
  });

  resize.observe(tileElement);
};

const renderTitle = () => {
  const title = document.querySelector('title');
  title.textContent = cleanString(state.current.layout.title) || 'New Tab';
};

const renderFavicon = () => {
  const favicon = document.querySelector('.favicon');
  favicon.href = cleanString(state.current.layout.favicon) || 'icon/favicon.svg';
};

export const layout = {
  element: {
    layout: layoutElement,
    tile: tileElement,
    divider: dividerElement
  },
  onResize: (listener) => {
    resizeListeners.push(listener);
  },
  init: () => {
    applyCSSVar([
      'layout.size',
      'layout.width',
      'layout.area.tile.width',
      'layout.padding',
      'layout.gutter'
    ]);
    applyCSSClass([
      'layout.alignment',
      'layout.direction',
      'layout.order',
      'layout.area.tile.justify',
      'layout.scrollbar'
    ]);
    applyCSSState([
      'layout.overscroll'
    ]);
    renderArea();
    renderTitle();
    renderFavicon();
  }
};
