import { state } from '../state';
import { applyCSSVar, applyCSSClass } from '../state/css';
import { data } from '../data';
import { tile } from '../tile';
import { theme } from '../theme';

import { createButton } from '../button';
import { formGroup, colorButtonControl } from '../form';

import { el, toggleChild } from '../../utility/el';

import './index.css';

let buttons = null;

const applyInitialStyles = () => {
  const isLowOpacity = state.current.theme.toolbar.opacity < 40;
  document.documentElement.classList.toggle('is-toolbar-opacity-low', isLowOpacity);

  buttons.accent.updateStyle(isLowOpacity ? ['dot', 'link'] : ['dot', 'line']);
  buttons.edit.updateStyle(isLowOpacity ? ['link'] : ['line']);
  buttons.setting.updateStyle(isLowOpacity ? ['link'] : ['line']);
  buttons.add.updateStyle(isLowOpacity ? ['link'] : ['line']);
};

export const toolbar = {
  updateEdit: () => {
    buttons?.edit.setActive(Boolean(state.current.tile.edit));
  },
  init: () => {
    const { position } = state.current.toolbar;
    const isLeftSide = position === 'top-left' || position === 'bottom-left';
    const groupElement = formGroup({ reverse: isLeftSide });
    const toolbarElement = el('div', { className: 'toolbar' }, [
      el('div', { className: 'toolbar-control' }, [groupElement])
    ]);

    buttons = {
      accent: colorButtonControl({
        id: 'theme-accent-quick',
        labelText: 'Text colour',
        srOnly: true,
        rgb: state.current.theme.accent.rgb,
        style: ['dot', 'line'],
        buttonClassList: ['toolbar-item'],
        onChange: (nextRgb) => {
          theme.applyTileAccent(nextRgb);
          data.save();
        }
      }),
      add: createButton({
        text: 'Add a new Tile',
        srOnly: true,
        iconName: 'add',
        classList: ['toolbar-item', 'toolbar-item-add'],
        style: ['line'],
        onClick: () => {
          tile.openAddModal();
        }
      }),
      edit: createButton({
        text: 'Enter edit tile mode',
        srOnly: true,
        iconName: 'edit',
        classList: ['toolbar-item', 'toolbar-item-edit'],
        style: ['line'],
        onClick: () => {
          tile.edit.toggle();
          toolbar.updateEdit();
        }
      }),
      setting: createButton({
        text: 'Open settings menu',
        srOnly: true,
        iconName: 'settings',
        classList: ['toolbar-item', 'toolbar-item-settings'],
        style: ['line'],
        onClick: async () => {
          const { menu } = await import('../menu');
          menu.toggle();
        }
      })
    };

    theme.onTileAccentChange(buttons.accent.setRgb);

    ['accent', 'add', 'edit'].forEach((key) => {
      toggleChild(groupElement, buttons[key].element, state.current.toolbar[key].show);
    });
    toggleChild(groupElement, buttons.setting.element, true);

    applyInitialStyles();
    applyCSSClass(['toolbar.location', 'toolbar.position']);
    applyCSSVar('toolbar.size');

    document.body.appendChild(toolbarElement);
    toolbar.updateEdit();
  }
};
