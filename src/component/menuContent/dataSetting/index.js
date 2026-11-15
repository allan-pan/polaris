import { data } from '../../data';
import { appName } from '../../appName';

import * as form from '../../form';

import { Button } from '../../button';

import { Control_helperText } from '../../control/helperText';

import { node } from '../../../utility/node';

const dataSetting = {};

dataSetting.control = {
  backup: {}
};

dataSetting.backup = (parent) => {

  dataSetting.control.backup.export = new Button({
    text: 'Export data',
    style: ['line'],
    func: () => {
      data.export();
    }
  });

  dataSetting.control.backup.copy = new Button({
    text: 'Copy to clipboard',
    style: ['line'],
    func: () => {
      navigator.clipboard.writeText(JSON.stringify(data.snapshot()));
    }
  });

  dataSetting.control.backup.exportHelper = new Control_helperText({
    text: ['Download a backup of your ' + appName + ' Tiles and Settings.']
  });

  dataSetting.control.backup.importInput = form.input.file({
    func: () => {

      const input = dataSetting.control.backup.importInput;
      const selected = input.files[0];

      input.value = '';

      if (!selected) {
        return;
      };

      if (!window.confirm('Replace your current ' + appName + ' Tiles and Settings with this backup?')) {
        return;
      };

      selected.text().then((text) => {
        data.import(text);
        window.location.reload();
      }).catch((error) => {
        dataSetting.control.backup.importError.textContent = 'Could not import this file. ' + error.message;
      });

    }
  });

  dataSetting.control.backup.importInput.setAttribute('accept', '.json,application/json');
  dataSetting.control.backup.importInput.style.display = 'none';

  dataSetting.control.backup.import = new Button({
    text: 'Import data',
    style: ['line'],
    func: () => {
      dataSetting.control.backup.importInput.click();
    }
  });

  dataSetting.control.backup.importHelper = new Control_helperText({
    text: ['Replace your current ' + appName + ' Tiles and Settings with a backup file. The page reloads after importing.']
  });

  dataSetting.control.backup.importError = form.helper({ text: '' });

  parent.appendChild(
    node('div', [
      form.wrap({
        children: [
          form.inline({
            gap: 'small',
            equalGap: true,
            wrap: true,
            children: [
              dataSetting.control.backup.import.wrap(),
              dataSetting.control.backup.export.wrap(),
              dataSetting.control.backup.copy.wrap()
            ]
          })
        ]
      }),
      dataSetting.control.backup.exportHelper.wrap(),
      dataSetting.control.backup.importInput,
      dataSetting.control.backup.importHelper.wrap(),
      dataSetting.control.backup.importError
    ])
  );

};

export { dataSetting }
