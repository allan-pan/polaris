import { state } from '../state';
import { tile } from '../tile';

import { node } from '../../utility/node';
import { applyCSSVar } from '../../utility/applyCSSVar';
import { applyCSSClass } from '../../utility/applyCSSClass';
import { applyCSSState } from '../../utility/applyCSSState';
import { trimString } from '../../utility/trimString';
import { isValidString } from '../../utility/isValidString';

import './index.css';

const layout = {}

layout.element = {
  layout: node('div|class:layout'),
  tile: node('div|class:layout-tile'),
  divider: node('div|class:layout-divider')
};

layout.area = {
  render: () => {

    layout.area.assemble();

    const body = document.querySelector('body');

    body.appendChild(layout.element.layout);

    const resize = new ResizeObserver((entries) => {

      const size = { sm: 550, md: 700, lg: 900, xl: 1100, xxl: 1600 };

      let breakpoint;

      entries.forEach(function(entry) {

        if (entry.contentRect.width <= size.sm) {
          breakpoint = 'xs';
        } else if (entry.contentRect.width > size.sm && entry.contentRect.width <= size.md) {
          breakpoint = 'sm';
        } else if (entry.contentRect.width > size.md && entry.contentRect.width <= size.lg) {
          breakpoint = 'md';
        } else if (entry.contentRect.width > size.lg && entry.contentRect.width <= size.xl) {
          breakpoint = 'lg';
        } else if (entry.contentRect.width > size.xl && entry.contentRect.width <= size.xxl) {
          breakpoint = 'xl';
        } else if (entry.contentRect.width > size.xxl) {
          breakpoint = 'xxl';
        };

      });

      state.get.current().layout.breakpoint = breakpoint;

      layout.breakpoint.render();
      layout.tile.size();

    });

    resize.observe(layout.element.tile);

  },
  assemble: () => {

    if (state.get.current().theme.layout.divider.size > 0) {

      layout.element.layout.appendChild(layout.element.divider);

    } else {

      if (layout.element.layout.contains(layout.element.divider)) {

        layout.element.layout.removeChild(layout.element.divider);

      };

    };

    if (state.get.current().tile.show) {

      layout.element.layout.appendChild(layout.element.tile);

    } else {

      if (layout.element.layout.contains(layout.element.tile)) {

        layout.element.layout.removeChild(layout.element.tile);

      };

    };

  },
};

layout.breakpoint = {
  render: () => {

    const html = document.querySelector('html');

    const size = ['xs', 'sm', 'md', 'lg', 'xl', 'xxl'];

    size.forEach((item, i) => {
      html.classList.remove('is-layout-breakpoint-' + item);
    });

    switch (state.get.current().layout.breakpoint) {
      case 'xs':
        html.classList.add('is-layout-breakpoint-xs');
        break;

      case 'sm':
        html.classList.add('is-layout-breakpoint-sm');
        break;

      case 'md':
        html.classList.add('is-layout-breakpoint-md');
        break;

      case 'lg':
        html.classList.add('is-layout-breakpoint-lg');
        break;

      case 'xl':
        html.classList.add('is-layout-breakpoint-xl');
        break;

      case 'xxl':
        html.classList.add('is-layout-breakpoint-xxl');
        break;

    };

  }
};

layout.tile = {
  size: () => {

    if (!tile.element.list.isConnected || layout.element.tile.clientWidth === 0) {
      return;
    };

    const listStyle = window.getComputedStyle(tile.element.list);
    const areaStyle = window.getComputedStyle(tile.element.area);
    const cellWidth = parseFloat(listStyle.getPropertyValue('--tile-cell-width')) * parseFloat(listStyle.fontSize);
    const gap = parseFloat(listStyle.columnGap) || 0;
    const padding = parseFloat(areaStyle.paddingLeft) + parseFloat(areaStyle.paddingRight);

    if (!Number.isFinite(cellWidth) || cellWidth <= 0) {
      return;
    };

    const availableWidth = layout.element.tile.clientWidth - padding;
    const maxColumnCount = Math.max(1, Math.floor((availableWidth + gap) / (cellWidth + gap)));
    const wideTilesUseTwoColumns = window.innerWidth >= 900 && ['md', 'lg', 'xl', 'xxl'].includes(state.get.current().layout.breakpoint);
    const requiredColumnCount = tile.all.reduce((count, item) => {

      return count + (wideTilesUseTwoColumns && item.shape.wide ? 2 : 1);

    }, 0);
    const columnCount = Math.min(Math.max(1, requiredColumnCount), maxColumnCount);
    const width = (columnCount * cellWidth) + ((columnCount - 1) * gap) + padding;

    layout.element.tile.style.setProperty('--tile-column-count', columnCount);
    layout.element.tile.style.setProperty('--tile-area-width', `${width}px`);

  }
};

layout.title = {
  render: () => {

    const title = document.querySelector('title');

    if (isValidString(state.get.current().layout.title)) {

      title.textContent = trimString(state.get.current().layout.title);

    } else {

      title.textContent = 'New Tab';

    };

  }
};

layout.favicon = {
  render: () => {

    const favicon = document.querySelector('.favicon');

    if (isValidString(state.get.current().layout.favicon)) {

      favicon.href = trimString(state.get.current().layout.favicon);

    } else {

      favicon.href = 'icon/favicon.svg';

    };

  }
};

layout.init = () => {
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
  layout.area.render();
  layout.title.render();
  layout.favicon.render();
};

export { layout };
