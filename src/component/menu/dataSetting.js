import { data } from '../data';
import { appName } from '../appName';

import { createButton } from '../button';
import { formWrap, formInline, formHelper, helperTextControl } from '../form';

import { el } from '../../utility/el';

export const renderDataSettings = (parent) => {
  const statusMessage = formHelper({ text: '' });

  const exportButton = createButton({
    text: 'Export data',
    style: ['line'],
    onClick: () => {
      data.export();
    }
  });

  const copyButton = createButton({
    text: 'Copy to clipboard',
    style: ['line'],
    onClick: async () => {
      statusMessage.textContent = '';

      if (!navigator.clipboard?.writeText) {
        statusMessage.textContent = 'Could not copy to clipboard. Clipboard API is unavailable.';
        return;
      }

      try {
        await navigator.clipboard.writeText(JSON.stringify(data.snapshot()));
      } catch (error) {
        statusMessage.textContent = `Could not copy to clipboard. ${error.message}`;
      }
    }
  });

  const exportHelper = helperTextControl([
    `Download a backup of your ${appName} Tiles and Settings.`
  ]);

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
    text: 'Import data',
    style: ['line'],
    onClick: () => {
      importInput.click();
    }
  });

  const importHelper = helperTextControl([
    `Replace your current ${appName} Tiles and Settings with a backup file. The page reloads after importing.`
  ]);

  parent.appendChild(
    el('div', [
      formWrap([
        formInline({
          gap: 'small',
          equalGap: true,
          wrap: true,
          children: [
            importButton.wrap(),
            exportButton.wrap(),
            copyButton.wrap()
          ]
        })
      ]),
      exportHelper.wrap(),
      importInput,
      importHelper.wrap(),
      statusMessage
    ])
  );
};
