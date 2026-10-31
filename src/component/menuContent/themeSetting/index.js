import { state } from '../../state';
import { theme } from '../../theme';
import { toolbar } from '../../toolbar';

import * as form from '../../form';

import { Collapse } from '../../collapse';

import { Control_helperText } from '../../control/helperText';
import { Control_radio } from '../../control/radio';
import { Control_hex } from '../../control/hex';

import { node } from '../../../utility/node';
import { applyCSSVar } from '../../../utility/applyCSSVar';
import { applyCSSClass } from '../../../utility/applyCSSClass';

const themeSetting = {};

themeSetting.control = {
  colour: {},
  accent: {},
  background: {},
  layout: { color: {} }
};

// Colour: the primary colour sets the text and shades used across the page
themeSetting.colour = (parent) => {

  const shade = () => {

    const formSticky = form.sticky();

    const formGroup = form.group({
      block: true,
      border: true
    });

    const shadeCount = state.get.current().theme.color.shades;

    for (var i = 1; i <= shadeCount; i++) {
      let count = i;

      if (count < 10) {
        count = '0' + count;
      };

      formGroup.appendChild(
        node('div|class:form-group-text form-group-text-borderless', [
          node('div|class:theme-color-box theme-color-shade-' + count + '')
        ])
      );
    };

    formSticky.appendChild(formGroup);

    return formSticky;
  };

  themeSetting.control.colour.primary = new Control_hex({
    object: state.get.current(),
    path: 'theme.color.range.primary',
    mode: 'primary',
    id: 'theme-color-primary',
    labelText: 'Primary colour',
    defaultValue: state.get.default().theme.color.range.primary,
    action: () => {
      theme.color.render();
    }
  });

  themeSetting.control.colour.helper = new Control_helperText({
    text: [
      'Backgrounds, Bookmarks and Modals use shades from the left.',
      'Text and form elements use shades from the right.'
    ]
  });

  parent.appendChild(
    node('div', [
      shade(),
      themeSetting.control.colour.helper.wrap(),
      node('hr'),
      themeSetting.control.colour.primary.wrap()
    ])
  );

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
      { id: 'theme-background-type-color', labelText: 'Custom colour', value: 'color' },
      { id: 'theme-background-type-gradient', labelText: 'Gradient', value: 'gradient' }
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

  themeSetting.control.background.gradient = {
    start: new Control_hex({
      object: state.get.current(),
      path: 'theme.background.gradient.start',
      id: 'theme-background-gradient-start',
      labelText: 'Background gradient start',
      defaultValue: state.get.default().theme.background.gradient.start.rgb,
      action: () => {
        applyCSSVar([
          'theme.background.gradient.start.rgb.r',
          'theme.background.gradient.start.rgb.g',
          'theme.background.gradient.start.rgb.b'
        ]);
        toolbar.current.update.style();
      }
    }),
    end: new Control_hex({
      object: state.get.current(),
      path: 'theme.background.gradient.end',
      id: 'theme-background-gradient-end',
      labelText: 'Background gradient end',
      defaultValue: state.get.default().theme.background.gradient.end.rgb,
      action: () => {
        applyCSSVar([
          'theme.background.gradient.end.rgb.r',
          'theme.background.gradient.end.rgb.g',
          'theme.background.gradient.end.rgb.b'
        ]);
        toolbar.current.update.style();
      }
    })
  };

  const colorArea = node('div', [
    themeSetting.control.background.color.wrap()
  ]);

  const gradientArea = node('div', [
    themeSetting.control.background.gradient.start.wrap(),
    themeSetting.control.background.gradient.end.wrap()
  ]);

  themeSetting.control.background.typeCollapse = new Collapse({
    type: 'radio',
    radioGroup: themeSetting.control.background.type,
    target: [{
      id: themeSetting.control.background.type.radioSet[2].radio.value,
      content: colorArea
    }, {
      id: themeSetting.control.background.type.radioSet[3].radio.value,
      content: gradientArea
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

// Layout: the colour of the container that holds the bookmarks
themeSetting.layout = (parent) => {

  const layoutColor = themeSetting.control.layout.color;

  layoutColor.by = new Control_radio({
    object: state.get.current(),
    radioGroup: [
      { id: 'theme-layout-by-theme', labelText: 'Transparent', description: 'No background colour behind the bookmarks.', value: 'theme' },
      { id: 'theme-layout-by-custom', labelText: 'Custom colour', description: 'Use a custom colour behind the bookmarks.', value: 'custom' }
    ],
    label: 'Layout background colour',
    groupName: 'theme-layout-by',
    path: 'theme.layout.color.by',
    action: () => {
      applyCSSClass('theme.layout.color.by');
      layoutColor.collapse.update();
    }
  });

  layoutColor.color = new Control_hex({
    object: state.get.current(),
    path: 'theme.layout.color',
    id: 'theme-layout-color',
    labelText: 'Layout background colour',
    defaultValue: state.get.default().theme.layout.color.rgb,
    action: () => {
      applyCSSVar([
        'theme.layout.color.rgb.r',
        'theme.layout.color.rgb.g',
        'theme.layout.color.rgb.b'
      ]);
    }
  });

  layoutColor.area = node('div', [
    layoutColor.color.wrap()
  ]);

  layoutColor.collapse = new Collapse({
    type: 'radio',
    radioGroup: layoutColor.by,
    target: [{
      id: layoutColor.by.radioSet[1].radio.value,
      content: layoutColor.area
    }]
  });

  parent.appendChild(
    node('div', [
      layoutColor.by.wrap(),
      form.wrap({
        children: [
          form.indent({
            children: [
              layoutColor.collapse.collapse()
            ]
          })
        ]
      })
    ])
  );

};

export { themeSetting };
