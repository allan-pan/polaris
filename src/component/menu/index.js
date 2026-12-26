import { createModal } from '../modal';
import { renderThemeSettings } from './themeSetting';
import { renderDataSettings } from './dataSetting';

import { el } from '../../utility/el';

let activeModal = null;

const createSettingsContent = () => {
  const appearanceGroup = el('div', { className: 'settings-group' }, [
    el('h6', { className: 'settings-group-label', text: 'Appearance' })
  ]);
  renderThemeSettings(appearanceGroup);

  const dataGroup = el('div', { className: 'settings-group' }, [
    el('h6', { className: 'settings-group-label', text: 'Data' })
  ]);
  renderDataSettings(dataGroup);

  return el('div', { className: 'menu-form' }, [appearanceGroup, dataGroup]);
};

const createMenuModal = () => {
  let modal = null;

  modal = createModal({
    heading: 'Settings',
    content: createSettingsContent(),
    width: 39,
    draggable: true,
    cancelText: null,
    successText: 'Done',
    closeAction: () => {
      if (activeModal === modal) {
        activeModal = null;
      }
    }
  });

  return modal;
};

export const menu = {
  open: () => {
    if (activeModal) {
      activeModal.close();
    }

    activeModal = createMenuModal();
    activeModal.open();
  },
  close: () => {
    if (activeModal) {
      activeModal.close();
      activeModal = null;
    }
  },
  toggle: () => {
    if (activeModal) {
      menu.close();
    } else {
      menu.open();
    }
  }
};
