import { data } from '../data';
import { appName } from '../appName';

import { createButton } from '../button';

import { el } from '../../utility/el';

export const renderDataSettings = (parent) => {
  const statusMessage = el('div', { className: 'settings-status', text: '' });

  const exportButton = createButton({
    text: 'Export',
    onClick: () => {
      data.export();
    }
  });

  const copyButton = createButton({
    text: 'Copy JSON',
    onClick: async () => {
      statusMessage.textContent = '';

      if (!navigator.clipboard?.writeText) {
        statusMessage.textContent = 'Clipboard API is unavailable in this browser.';
        return;
      }

      try {
        await navigator.clipboard.writeText(JSON.stringify(data.snapshot()));
        statusMessage.textContent = 'Copied backup JSON to clipboard.';
      } catch (error) {
        statusMessage.textContent = `Could not copy to clipboard. ${error.message}`;
      }
    }
  });

  const importInput = el('input', {
    attrs: {
      type: 'file',
      accept: '.json,application/json'
    },
    on: {
      change: () => {
        const selected = importInput.files[0];
        importInput.value = '';
        statusMessage.textContent = '';

        if (!selected) {
          return;
        }

        if (!window.confirm(`Replace your current ${appName} Tiles and Settings with this backup?`)) {
          return;
        }

        selected.text().then((text) => {
          data.import(text);
          window.location.reload();
        }).catch((error) => {
          statusMessage.textContent = `Could not import this file. ${error.message}`;
        });
      }
    }
  });

  importInput.style.display = 'none';

  const importButton = createButton({
    text: 'Import file',
    onClick: () => {
      importInput.click();
    }
  });

  parent.appendChild(
    el('div', { className: 'settings-row' }, [
      el('div', { className: 'settings-row-meta' }, [
        el('span', { className: 'settings-row-title', text: 'Backup' }),
        el('span', { className: 'settings-row-desc', text: `Save or copy your ${appName} data` })
      ]),
      el('div', { className: 'settings-row-control' }, [
        exportButton.element,
        copyButton.element
      ])
    ])
  );

  parent.appendChild(
    el('div', { className: 'settings-row' }, [
      el('div', { className: 'settings-row-meta' }, [
        el('span', { className: 'settings-row-title', text: 'Restore' }),
        el('span', { className: 'settings-row-desc', text: 'Replaces current data and reloads' })
      ]),
      el('div', { className: 'settings-row-control' }, [
        importInput,
        importButton.element
      ])
    ])
  );

  parent.appendChild(statusMessage);
};
