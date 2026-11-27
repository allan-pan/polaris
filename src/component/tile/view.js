import { state } from '../state';
import { contrastTextHsl } from '../theme';

import { el, toggleChild } from '../../utility/el';
import { rgbToHsl } from '../../utility/convertColor';
import { cleanString } from '../../utility/cleanString';

export const createTileView = (initialLink, { preview = false } = {}) => {
  const letterEl = el('div', { className: 'tile-display-visual-letter' });
  const visualEl = el('div', { className: 'tile-display-visual' }, [letterEl]);
  const displayEl = el('div', { className: 'tile-display' });
  const displayWrapEl = el('div', { className: 'tile-display-wrap' }, [displayEl]);

  const bgImageEl = el('div', { className: 'tile-background-image' });
  const bgWrapEl = el('div', { className: 'tile-background-wrap' }, [bgImageEl]);

  const linkEl = el('a', { className: 'tile-link' });
  const frontEl = el('div', { className: 'tile-front' }, [linkEl]);

  const urlTextEl = el('span', { className: 'tile-url-text' });
  const urlWrapEl = el('div', { className: 'tile-url' }, [urlTextEl]);
  const backEl = el('div', { className: 'tile-back' });

  const tileEl = el('div', { className: preview ? 'tile tile-preview' : 'tile' }, [frontEl, backEl]);

  const update = (link) => {
    const trimmedUrl = cleanString(link.url);
    const hasUrl = trimmedUrl.length > 0;

    linkEl.setAttribute('href', hasUrl && !preview ? trimmedUrl : '#');
    if (state.current.tile.newTab && !preview) {
      linkEl.setAttribute('target', '_blank');
    } else {
      linkEl.removeAttribute('target');
    }

    letterEl.textContent = link.display.visual.letter;
    toggleChild(displayEl, visualEl, cleanString(link.display.visual.letter).length > 0);
    toggleChild(linkEl, displayWrapEl, Boolean(link.display.visual.show));

    const isImageBg = link.background.type === 'image';
    toggleChild(linkEl, bgWrapEl, isImageBg);

    if (hasUrl) {
      urlTextEl.textContent = trimmedUrl.replace(/^https?:\/\//i, '').replace('www.', '').replace(/\/+$/, '');
      urlTextEl.title = trimmedUrl;
    }
    toggleChild(backEl, urlWrapEl, hasUrl);

    state.option.layout.alignment.forEach((alignment) => {
      tileEl.classList.remove(`is-tile-alignment-${alignment}`);
    });
    tileEl.classList.add(`is-tile-alignment-${link.display.alignment}`);

    tileEl.style.setProperty('--tile-display-translate-x', link.display.translate.x);
    tileEl.style.setProperty('--tile-display-translate-y', link.display.translate.y);
    tileEl.style.setProperty('--tile-display-rotate', link.display.rotate);
    tileEl.style.setProperty('--tile-display-visual-size', link.display.visual.size);

    if (link.accent.custom) {
      const { r, g, b } = link.accent.rgb;
      tileEl.style.setProperty('--tile-display-visual-color', `${r}, ${g}, ${b}`);
    } else {
      tileEl.style.removeProperty('--tile-display-visual-color');
    }

    if (isImageBg) {
      tileEl.classList.remove('tile-custom-color');
      tileEl.style.removeProperty('--theme-color');
      tileEl.style.removeProperty('--theme-color-text');

      const imageUrl = cleanString(link.background.imageUrl);
      if (imageUrl) {
        tileEl.style.setProperty('--tile-background-image-url', `url("${imageUrl}")`);
      } else {
        tileEl.style.removeProperty('--tile-background-image-url');
      }
    } else {
      const hsl = rgbToHsl(link.background.rgb);
      tileEl.style.setProperty('--theme-color', `${hsl.h}, ${hsl.s}%, ${hsl.l}%`);
      tileEl.style.setProperty('--theme-color-text', contrastTextHsl(link.background.rgb));
      tileEl.style.removeProperty('--tile-background-image-url');
      tileEl.classList.add('tile-custom-color');
    }

    tileEl.classList.toggle('tile-tall', Boolean(link.shape.tall));
    tileEl.classList.toggle('tile-wide', Boolean(link.shape.wide));
  };

  update(initialLink);

  return {
    element: tileEl,
    front: frontEl,
    back: backEl,
    update
  };
};
