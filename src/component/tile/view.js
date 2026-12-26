import { state } from '../state';
import { contrastTextHsl } from '../theme';

import { el, toggleChild } from '../../utility/el';
import { rgbToHsl } from '../../utility/convertColor';
import { cleanString } from '../../utility/cleanString';

export const createTileView = (initialLink, { preview = false } = {}) => {
  let letterEl = null;
  let visualEl = null;
  let displayEl = null;
  let displayWrapEl = null;
  let bgImageEl = null;
  let bgWrapEl = null;
  let urlTextEl = null;
  let urlWrapEl = null;

  const linkEl = el('a', { className: 'tile-link' });
  const frontEl = el('div', { className: 'tile-front' }, [linkEl]);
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

    const showVisualWrap = Boolean(link.display.visual.show);
    const hasLetter = cleanString(link.display.visual.letter).length > 0;
    if (showVisualWrap) {
      if (!displayWrapEl) {
        displayEl = el('div', { className: 'tile-display' });
        displayWrapEl = el('div', { className: 'tile-display-wrap' }, [displayEl]);
      }
      if (hasLetter) {
        if (!visualEl) {
          letterEl = el('div', { className: 'tile-display-visual-letter' });
          visualEl = el('div', { className: 'tile-display-visual' }, [letterEl]);
        }
        letterEl.textContent = link.display.visual.letter;
        toggleChild(displayEl, visualEl, true);
      } else if (visualEl) {
        toggleChild(displayEl, visualEl, false);
        visualEl = null;
        letterEl = null;
      }
      toggleChild(linkEl, displayWrapEl, true);
    } else if (displayWrapEl) {
      toggleChild(linkEl, displayWrapEl, false);
      displayWrapEl = null;
      displayEl = null;
      visualEl = null;
      letterEl = null;
    }

    const isImageBg = link.background.type === 'image';
    if (isImageBg) {
      if (!bgWrapEl) {
        bgImageEl = el('div', { className: 'tile-background-image' });
        bgWrapEl = el('div', { className: 'tile-background-wrap' }, [bgImageEl]);
      }
      toggleChild(linkEl, bgWrapEl, true);
    } else if (bgWrapEl) {
      toggleChild(linkEl, bgWrapEl, false);
      bgWrapEl = null;
      bgImageEl = null;
    }

    if (hasUrl) {
      if (!urlWrapEl) {
        urlTextEl = el('span', { className: 'tile-url-text' });
        urlWrapEl = el('div', { className: 'tile-url' }, [urlTextEl]);
      }
      urlTextEl.textContent = trimmedUrl.replace(/^https?:\/\//i, '').replace('www.', '').replace(/\/+$/, '');
      urlTextEl.title = trimmedUrl;
      toggleChild(backEl, urlWrapEl, true);
    } else if (urlWrapEl) {
      toggleChild(backEl, urlWrapEl, false);
      urlWrapEl = null;
      urlTextEl = null;
    }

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
