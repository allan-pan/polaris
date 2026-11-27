import { createTileView } from './view';
import { el } from '../../utility/el';

import './preview.css';

export const createTilePreview = (initialLink) => {
  const title = el('div', { className: 'tile-preview-title small muted' });
  const view = createTileView(initialLink, { preview: true });
  const grid = el('div', { className: 'tile-preview-grid' }, [view.element]);
  const area = el('div', { className: 'tile-preview-area' }, [title, grid]);

  const syncShape = (link) => {
    const isTall = Boolean(link.shape.tall);
    const isWide = Boolean(link.shape.wide);

    grid.classList.toggle('tile-preview-grid-tall', isTall);
    grid.classList.toggle('tile-preview-grid-wide', isWide);
    title.textContent = (isTall || isWide) ? 'Preview (50% scale)' : 'Preview';
  };

  syncShape(initialLink);

  return {
    element: area,
    update: (link) => {
      view.update(link);
      syncShape(link);
    }
  };
};
