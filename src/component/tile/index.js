import { state } from '../state';
import { applyCSSVar, applyCSSClass, applyCSSState } from '../state/css';
import { data } from '../data';
import { layout } from '../layout';
import { tileDefault } from './default';

import { createButton } from '../button';
import { createTileItem } from './item';

import { el } from '../../utility/el';

import './index.css';
import './empty.css';

const areaEl = el('div', { className: 'tile-area' });
const listEl = el('div', { className: 'tile-list' });

let renderedItems = [];
let sortableInstance = null;

const syncSortable = async (editing) => {
  if (editing) {
    if (!sortableInstance) {
      const { default: Sortable } = await import('sortablejs');
      if (!state.current.tile.edit || sortableInstance) {
        return;
      }
      sortableInstance = Sortable.create(listEl, {
        handle: '.tile-control-sort',
        ghostClass: 'tile-sort-placeholder',
        animation: 500,
        easing: 'cubic-bezier(0.8, 0.8, 0.4, 1.4)',
        filter: '.tile-empty',
        onEnd: (event) => {
          moveTile(event.oldIndex, event.newIndex);
        }
      });
    }
  } else if (sortableInstance) {
    sortableInstance.destroy();
    sortableInstance = null;
  }
};

const createEmptyState = (onAdd) => {
  const addButton = createButton({
    text: 'Add a new Tile',
    iconName: 'addTile',
    size: 'small',
    onClick: onAdd
  });

  return el('div', { className: 'tile-empty' }, [
    el('p', { className: 'tile-empty-headline small muted', text: 'No Tiles' }),
    el('div', { className: 'tile-empty-control' }, [addButton.element])
  ]);
};

const propagateTileSettings = (link, propagate) => {
  if (!propagate.display && !propagate.layout && !propagate.theme) {
    return;
  }

  state.tiles.forEach((item) => {
    if (propagate.display) {
      item.display.visual.show = link.display.visual.show;
      item.display.visual.size = link.display.visual.size;
      item.display.alignment = link.display.alignment;
      item.display.translate = { ...link.display.translate };
    }

    if (propagate.layout) {
      item.shape.wide = link.shape.wide;
      item.shape.tall = link.shape.tall;
    }

    if (propagate.theme) {
      item.accent = {
        custom: link.accent.custom,
        rgb: { ...link.accent.rgb }
      };
    }
  });
};

const moveTile = (origin, destination) => {
  const clamped = Math.max(0, Math.min(state.tiles.length - 1, destination));
  if (clamped === origin) {
    return;
  }

  const [moved] = state.tiles.splice(origin, 1);
  state.tiles.splice(clamped, 0, moved);
  data.save();
  tile.render();
};

const removeTile = (index) => {
  state.tiles.splice(index, 1);
  data.save();
  tile.render();
};

const openTileModal = async ({ link, position, isNew, heading, successText, onSave }) => {
  const [{ createModal }, { createTileForm }] = await Promise.all([
    import('../modal'),
    import('./form')
  ]);

  const tileForm = createTileForm({
    link,
    position,
    tileCount: state.tiles.length,
    isNew
  });

  const modal = createModal({
    heading,
    content: tileForm.element,
    successText,
    width: state.current.tile.style === 'block' ? 56 : 64,
    draggable: true,
    successAction: () => {
      onSave(tileForm.getDraft());
    }
  });

  modal.open();
};

const openEditModal = (index) => {
  openTileModal({
    link: state.tiles[index],
    position: index,
    isNew: false,
    heading: 'Edit tile',
    successText: 'Save',
    onSave: ({ link, position, propagate }) => {
      state.tiles.splice(index, 1);
      state.tiles.splice(position, 0, link);
      propagateTileSettings(link, propagate);
      data.save();
      tile.render();
    }
  });
};

const openAddModal = () => {
  openTileModal({
    link: tileDefault,
    position: state.tiles.length,
    isNew: true,
    heading: 'Add a new Tile',
    successText: 'Add',
    onSave: ({ link, position, propagate }) => {
      link.timestamp = Date.now();
      state.tiles.splice(position, 0, link);
      propagateTileSettings(link, propagate);
      data.save();
      tile.render();
    }
  });
};

const updateGridSize = () => {
  if (!listEl.isConnected || layout.element.tile.clientWidth === 0) {
    return;
  }

  const listStyle = window.getComputedStyle(listEl);
  const areaStyle = window.getComputedStyle(areaEl);
  const cellWidth = parseFloat(listStyle.getPropertyValue('--tile-cell-width')) * parseFloat(listStyle.fontSize);
  const gap = parseFloat(listStyle.columnGap) || 0;
  const padding = parseFloat(areaStyle.paddingLeft) + parseFloat(areaStyle.paddingRight);

  if (!Number.isFinite(cellWidth) || cellWidth <= 0) {
    return;
  }

  const availableWidth = layout.element.tile.clientWidth - padding;
  const maxColumnCount = Math.max(1, Math.floor((availableWidth + gap) / (cellWidth + gap)));
  const wideTilesUseTwoColumns = window.innerWidth >= 900 && ['md', 'lg', 'xl', 'xxl'].includes(state.current.layout.breakpoint);
  const requiredColumnCount = state.tiles.reduce(
    (count, item) => count + (wideTilesUseTwoColumns && item.shape.wide ? 2 : 1),
    0
  );
  const columnCount = Math.min(Math.max(1, requiredColumnCount), maxColumnCount);
  const width = (columnCount * cellWidth) + ((columnCount - 1) * gap) + padding;

  layout.element.tile.style.setProperty('--tile-column-count', columnCount);
  layout.element.tile.style.setProperty('--tile-area-width', `${width}px`);
};

export const tile = {
  edit: {
    render: () => {
      applyCSSState('tile.edit');
      const editing = Boolean(state.current.tile.edit);
      renderedItems.forEach((item) => item.setControlsEnabled(editing));
      syncSortable(editing);
    },
    toggle: () => {
      state.current.tile.edit = !state.current.tile.edit;
      tile.edit.render();
    }
  },
  openAddModal,
  render: () => {
    renderedItems = [];
    listEl.replaceChildren();

    if (state.tiles.length > 0) {
      state.tiles.forEach((link, index) => {
        const item = createTileItem({
          link,
          onMove: (delta) => moveTile(index, index + delta),
          onEdit: () => openEditModal(index),
          onRemove: () => removeTile(index)
        });

        listEl.appendChild(item.element);
        renderedItems.push(item);
      });
    } else {
      listEl.appendChild(createEmptyState(openAddModal));
    }

    updateGridSize();
  },
  init: () => {
    applyCSSVar(['tile.size']);
    applyCSSClass([
      'tile.orientation',
      'tile.style'
    ]);
    applyCSSState([
      'tile.show',
      'tile.hoverScale.show',
      'tile.shadow.show',
      'tile.line.show',
      'tile.url.show'
    ]);

    areaEl.appendChild(listEl);
    layout.element.tile.appendChild(areaEl);
    layout.onResize(updateGridSize);

    tile.render();
    tile.edit.render();
  }
};
