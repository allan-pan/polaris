import { createButton } from '../button';
import { el } from '../../utility/el';

import './index.css';

export const createTab = ({ group = [] } = {}) => {
  const indicator = el('div', { className: 'tab-nav-indicator' });
  const navGroup = el('div', { className: 'tab-nav-group' });
  const nav = el('div', { className: 'tab-nav' }, [indicator, navGroup]);
  const content = el('div', { className: 'tab-content' });
  const tab = el('div', { className: 'tab' }, [nav, content]);

  indicator.addEventListener('animationend', () => {
    tab.classList.add('tab-nav-indicator-active');
  }, { once: true });

  let activeIndex = Math.max(0, group.findIndex((item) => item.active));

  const renderIndicator = () => {
    const activeTab = items[activeIndex];
    if (!activeTab) {
      return;
    }

    const navBox = tab.getBoundingClientRect();
    const itemBox = activeTab.toggle.element.getBoundingClientRect();
    if (itemBox.width === 0 && itemBox.height === 0) {
      return;
    }

    tab.style.setProperty('--tab-indicator-top', Math.round(itemBox.top - navBox.top));
    tab.style.setProperty('--tab-indicator-left', Math.round(itemBox.left - navBox.left));
    tab.style.setProperty('--tab-indicator-width', Math.round(itemBox.width));
    tab.style.setProperty('--tab-indicator-height', Math.round(itemBox.height));
  };

  const renderContent = () => {
    items.forEach((item, index) => {
      item.area.classList.toggle('is-hidden', index !== activeIndex);
    });
  };

  const renderNav = () => {
    items.forEach((item, index) => {
      item.toggle.setActive(index === activeIndex);
    });
  };

  const items = group.map((item, index) => {
    const toggle = createButton({
      text: item.tabText,
      classList: ['tab-nav-button', 'form-group-item-equal'],
      onClick: () => {
        activeIndex = index;
        renderContent();
        renderNav();
        renderIndicator();
      }
    });

    navGroup.appendChild(toggle.element);
    content.appendChild(item.area);

    return { area: item.area, toggle };
  });

  let pendingFrame = null;

  const resizeObserver = new ResizeObserver(() => {
    if (pendingFrame !== null) {
      cancelAnimationFrame(pendingFrame);
    }

    pendingFrame = requestAnimationFrame(() => {
      pendingFrame = null;
      renderIndicator();
    });
  });
  resizeObserver.observe(navGroup);

  renderContent();
  renderNav();

  return {
    element: tab
  };
};
