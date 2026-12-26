import { state } from '../state';
import { createTileView } from './view';

import { createButton } from '../button';

import { el } from '../../utility/el';

const createControlButtons = ({ onMove, onEdit, onRemove }) => [
  createButton({
    text: 'Move this tile left',
    srOnly: true,
    iconName: 'arrowKeyboardLeft',
    style: ['link'],
    title: 'Move this tile left',
    classList: ['tile-control-button', 'tile-control-left'],
    onClick: () => onMove(-1)
  }),
  createButton({
    text: 'Drag tile to reorder',
    srOnly: true,
    iconName: 'drag',
    style: ['link'],
    title: 'Drag tile to reorder',
    classList: ['tile-control-button', 'tile-control-sort']
  }),
  createButton({
    text: 'Move this tile right',
    srOnly: true,
    iconName: 'arrowKeyboardRight',
    style: ['link'],
    title: 'Move this tile right',
    classList: ['tile-control-button', 'tile-control-right'],
    onClick: () => onMove(1)
  }),
  createButton({
    text: 'Edit this tile',
    srOnly: true,
    iconName: 'edit',
    style: ['link'],
    title: 'Edit this tile',
    classList: ['tile-control-button', 'tile-control-edit'],
    onClick: () => onEdit()
  }),
  createButton({
    text: 'Remove this tile',
    srOnly: true,
    iconName: 'cross',
    style: ['link'],
    title: 'Remove this tile',
    classList: ['tile-control-button', 'tile-control-remove'],
    onClick: async () => {
      const { createModal } = await import('../modal');
      const removeModal = createModal({
        heading: 'Remove tile',
        content: 'Are you sure you want to remove this Tile? This can not be undone.',
        successText: 'Remove',
        width: 'small',
        successAction: () => onRemove()
      });

      removeModal.open();
    }
  })
];

export const createTileItem = ({
  link,
  onMove,
  onEdit,
  onRemove
}) => {
  const view = createTileView(link, { preview: false });
  let controlEl = null;

  const setControlsEnabled = (enabled) => {
    if (enabled) {
      if (!controlEl) {
        const buttons = createControlButtons({ onMove, onEdit, onRemove });
        controlEl = el('div', { className: 'tile-control' }, buttons.map((b) => b.element));
        view.back.prepend(controlEl);
      }
    } else if (controlEl) {
      controlEl.remove();
      controlEl = null;
    }
  };

  setControlsEnabled(Boolean(state.current.tile.edit));

  return {
    element: view.element,
    setControlsEnabled
  };
};
