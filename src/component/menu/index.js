import { createOverlay } from '../overlay';
import { createButton } from '../button';
import { renderThemeSettings } from './themeSetting';
import { renderDataSettings } from './dataSetting';

import { el } from '../../utility/el';

import './frame.css';
import './nav.css';
import './close.css';
import './content.css';

const SECTIONS = [
  { id: 'theming', title: 'Theming', render: renderThemeSettings },
  { id: 'backup', title: 'Backup', render: renderDataSettings }
];

const resetLocationHash = () => {
  if (window.location.hash && 'replaceState' in history) {
    const { origin, pathname, search } = window.location;
    history.replaceState('', document.title, origin + pathname + search);
  }
};

let activeOverlay = null;

const createMenuOverlay = () => {
  const contentElement = el('div', { className: 'menu-content menu-content-overscroll' });

  SECTIONS.forEach(({ id, title, render }) => {
    const formElement = el('div', { className: 'menu-item-form menu-item-form-indent' });
    render(formElement);

    contentElement.appendChild(
      el('div', {
        id: `menu-content-item-${id}`,
        className: 'menu-content-item'
      }, [
        el('div', { className: 'menu-item-header' }, [
          el('h1', { className: 'menu-item-header-text', text: title })
        ]),
        formElement
      ])
    );
  });

  const navTab = createButton({
    text: 'Settings',
    style: ['link'],
    block: true,
    classList: ['menu-nav-tab', 'active'],
    onClick: () => {
      contentElement.scrollTop = 0;
    }
  });

  const subnavLinks = SECTIONS.map(({ id, title }) => el('a', {
    className: 'menu-nav-sub button button-link button-small',
    text: title,
    attrs: { href: `#menu-content-item-${id}` }
  }));

  const navElement = el('div', { className: 'menu-nav' }, [
    el('div', { className: 'menu-nav-item active' }, [
      navTab.element,
      el('div', { className: 'menu-subnav active' }, subnavLinks)
    ])
  ]);

  let overlay = null;

  const closeButton = createButton({
    text: 'Close settings menu',
    srOnly: true,
    style: ['link'],
    iconName: 'cross',
    classList: ['menu-close-button'],
    onClick: () => {
      overlay?.close();
    }
  });

  const closeWrap = el('div', { className: 'menu-close' }, [closeButton.element]);
  const menuElement = el('section', { className: 'menu' }, [
    el('div', { className: 'menu-area' }, [navElement, closeWrap, contentElement])
  ]);

  overlay = createOverlay({
    element: menuElement,
    onClose: () => {
      resetLocationHash();
      if (activeOverlay === overlay) {
        activeOverlay = null;
      }
    }
  });

  return overlay;
};

export const menu = {
  open: () => {
    if (activeOverlay) {
      activeOverlay.close();
    }

    activeOverlay = createMenuOverlay();
    activeOverlay.open();
  },
  close: () => {
    if (activeOverlay) {
      activeOverlay.close();
      activeOverlay = null;
    }
  },
  toggle: () => {
    if (activeOverlay) {
      menu.close();
    } else {
      menu.open();
    }
  }
};
