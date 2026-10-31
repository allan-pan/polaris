import { state } from '../../state';
import { toolbar } from '../../toolbar';

import * as form from '../../form';

import { Collapse } from '../../collapse';

import { Control_radio } from '../../control/radio';
import { Control_hex } from '../../control/hex';

import { node } from '../../../utility/node';
import { applyCSSVar } from '../../../utility/applyCSSVar';
import { applyCSSClass } from '../../../utility/applyCSSClass';

const themeSetting = {};

themeSetting.control = {
  accent: {},
  background: {}
};

// Accent: the highlight colour used for buttons, links and the toolbar
themeSetting.accent = (parent) => {

  themeSetting.control.accent.color = new Control_hex({
    object: state.get.current(),
    path: 'theme.accent',
    id: 'theme-accent',
    labelText: 'Accent colour',
    defaultValue: state.get.default().theme.accent.rgb,
    action: () => {
      applyCSSVar([
        'theme.accent.rgb.r',
        'theme.accent.rgb.g',
        'theme.accent.rgb.b'
      ]);
      toolbar.current.update.style();
      toolbar.current.update.accent();
    }
  });

  parent.appendChild(
    node('div', [
      themeSetting.control.accent.color.wrap()
    ])
  );

};

// Background: the colour behind the whole page
themeSetting.background = (parent) => {

  themeSetting.control.background.type = new Control_radio({
    object: state.get.current(),
    radioGroup: [
      { id: 'theme-background-type-theme', labelText: 'Background by Theme', description: 'Use the Background colour defined by the Theme.', value: 'theme' },
      { id: 'theme-background-type-accent', labelText: 'Background by Accent', description: 'Use the Accent colour for the Background.', value: 'accent' },
      { id: 'theme-background-type-color', labelText: 'Custom colour', value: 'color' }
    ],
    groupName: 'theme-background-type',
    path: 'theme.background.type',
    action: () => {
      applyCSSClass('theme.background.type');
      themeSetting.control.background.typeCollapse.update();
      toolbar.current.update.style();
    }
  });

  themeSetting.control.background.color = new Control_hex({
    object: state.get.current(),
    path: 'theme.background.color',
    id: 'theme-background-color',
    labelText: 'Background colour',
    defaultValue: state.get.default().theme.background.color.rgb,
    action: () => {
      applyCSSVar([
        'theme.background.color.rgb.r',
        'theme.background.color.rgb.g',
        'theme.background.color.rgb.b'
      ]);
      toolbar.current.update.style();
    }
  });

  const colorArea = node('div', [
    themeSetting.control.background.color.wrap()
  ]);

  themeSetting.control.background.typeCollapse = new Collapse({
    type: 'radio',
    radioGroup: themeSetting.control.background.type,
    target: [{
      id: themeSetting.control.background.type.radioSet[2].radio.value,
      content: colorArea
    }]
  });

  parent.appendChild(
    node('div', [
      themeSetting.control.background.type.wrap(),
      form.wrap({
        children: [
          form.indent({
            children: [
              themeSetting.control.background.typeCollapse.collapse()
            ]
          })
        ]
      })
    ])
  );

};

// Bookmarks: the colour of the surface that contains the bookmark tiles
themeSetting.bookmarks = (parent) => {

  themeSetting.control.bookmarks = {};

  themeSetting.control.bookmarks.color = new Control_hex({
    object: state.get.current(),
    path: 'theme.bookmark.color',
    id: 'theme-bookmark-color',
    labelText: 'Bookmark island colour',
    defaultValue: state.get.default().theme.bookmark.color.rgb,
    action: () => {
      applyCSSVar([
        'theme.bookmark.color.rgb.r',
        'theme.bookmark.color.rgb.g',
        'theme.bookmark.color.rgb.b'
      ]);
      applyCSSClass('theme.bookmark.color.by');
    }
  });

  parent.appendChild(
    node('div', [
      themeSetting.control.bookmarks.color.wrap()
    ])
  );

};

themeSetting.settings = (parent) => {
  themeSetting.accent(parent);
  parent.appendChild(node('hr'));
  themeSetting.background(parent);
  parent.appendChild(node('hr'));
  themeSetting.bookmarks(parent);
};

export { themeSetting };
