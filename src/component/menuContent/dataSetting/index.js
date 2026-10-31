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
    text: ['Download a backup of your ' + appName + ' Bookmarks and Settings.']
  });

  parent.appendChild(
    node('div', [
      form.wrap({
        children: [
          form.inline({
            gap: 'small',
            equalGap: true,
            wrap: true,
            children: [
              dataSetting.control.backup.export.wrap(),
              dataSetting.control.backup.copy.wrap()
            ]
          })
        ]
      }),
      dataSetting.control.backup.exportHelper.wrap()
    ])
  );

};

export { dataSetting }
