import { state } from '../state';
import { tileDefault } from './default';

import {
  checkboxControl,
  hexControl,
  selectControl,
  sliderControl,
  textControl
} from '../form';
import { createTab } from '../tab';
import { createTilePreview } from './preview';

import { el } from '../../utility/el';

import './form.css';

const TILE_MIN_MAX = {
  rotate: { min: -180, max: 180 },
  translate: { min: -300, max: 300 },
  visualSize: { min: 5, max: 400 }
};

const formatAlignmentLabel = (value) =>
  value.split('-').map((word) => word[0].toUpperCase() + word.slice(1)).join(' ');

const ALIGNMENT_OPTIONS = state.option.layout.alignment.map((value, index) => ({
  id: `display-alignment-${value}`,
  labelText: formatAlignmentLabel(value),
  value,
  position: index + 1
}));

const ordinalNumber = (number) => {
  const j = number % 10;
  const k = number % 100;

  if (j === 1 && k !== 11) return `${number}st`;
  if (j === 2 && k !== 12) return `${number}nd`;
  if (j === 3 && k !== 13) return `${number}rd`;

  return `${number}th`;
};

const row = (title, description, controlEl) => el('div', { className: 'settings-row' }, [
  el('div', { className: 'settings-row-meta' }, [
    el('span', { className: 'settings-row-title', text: title }),
    ...(description ? [el('span', { className: 'settings-row-desc', text: description })] : [])
  ]),
  el('div', { className: 'settings-row-control' }, [controlEl])
]);

const stackedRow = (title, controlEl, description) => el('div', { className: 'settings-row-stacked' }, [
  el('div', { className: 'settings-row-meta' }, [
    el('span', { className: 'settings-row-title', text: title }),
    ...(description ? [el('span', { className: 'settings-row-desc', text: description })] : [])
  ]),
  controlEl
]);

const createPropagateCheckbox = ({ key, id, labelText, draftPropagate }) => checkboxControl({
  id,
  labelText,
  checked: false,
  onChange: (checked) => {
    draftPropagate[key] = checked;
  }
}).wrap();

const createAlignmentPicker = ({ value, onChange }) => {
  const buttons = ALIGNMENT_OPTIONS.map((opt) => {
    const btn = el('button', {
      className: opt.value === value ? 'align-dot-btn is-active' : 'align-dot-btn',
      attrs: {
        type: 'button',
        title: opt.labelText,
        'aria-label': opt.labelText,
        'aria-pressed': String(opt.value === value)
      },
      on: {
        click: () => {
          buttons.forEach((b) => {
            const active = b.value === opt.value;
            b.element.classList.toggle('is-active', active);
            b.element.setAttribute('aria-pressed', String(active));
          });
          onChange(opt.value);
        }
      }
    }, [el('span', { className: 'align-dot' })]);

    return { value: opt.value, element: btn };
  });

  return el('div', {
    className: 'align-matrix',
    attrs: { role: 'group', 'aria-label': 'Text alignment' }
  }, buttons.map((b) => b.element));
};

const createSegmented = ({ options, value, onChange }) => {
  const buttons = options.map((opt) => {
    const btn = el('button', {
      className: opt.value === value ? 'segmented-btn is-active' : 'segmented-btn',
      text: opt.label,
      attrs: { type: 'button' },
      on: {
        click: () => {
          buttons.forEach((b) => b.element.classList.toggle('is-active', b.value === opt.value));
          onChange(opt.value);
        }
      }
    });
    return { value: opt.value, element: btn };
  });

  return el('div', { className: 'segmented' }, buttons.map((b) => b.element));
};

const buildDetailsTab = ({ draftLink, draftPropagate, initialPosition, tileCount, isNew, onPositionChange, refreshPreview }) => {
  const positionCount = Math.max(tileCount + (isNew ? 1 : 0), 1);
  const positionOptions = Array.from({ length: positionCount }, (_, i) => ordinalNumber(i + 1));

  const url = textControl({
    id: 'url',
    value: draftLink.url,
    placeholder: 'https://www.example.com/',
    labelText: 'URL',
    srOnly: true,
    onChange: (value) => {
      draftLink.url = value;
      refreshPreview();
    }
  });

  const positionSelect = selectControl({
    id: 'position-destination',
    labelText: 'Position',
    srOnly: true,
    options: positionOptions,
    selectedIndex: initialPosition,
    onChange: onPositionChange
  });

  const shapeWide = checkboxControl({
    id: 'shape-wide',
    labelText: 'Wide',
    checked: draftLink.shape.wide,
    onChange: (checked) => {
      draftLink.shape.wide = checked;
      refreshPreview();
    }
  });

  const shapeTall = checkboxControl({
    id: 'shape-tall',
    labelText: 'Tall',
    checked: draftLink.shape.tall,
    onChange: (checked) => {
      draftLink.shape.tall = checked;
      refreshPreview();
    }
  });

  const shapeToggles = el('div', { className: 'tile-shape-toggles' }, [
    shapeWide.wrap(),
    shapeTall.wrap()
  ]);

  return el('div', { className: 'tile-tab-pane' }, [
    stackedRow('URL', url.wrap()),
    row('Position', 'Order in the tile grid', positionSelect.wrap()),
    row('Shape', 'Span across 2 columns or rows', shapeToggles),
    el('div', { className: 'settings-footer-note' }, [
      createPropagateCheckbox({
        key: 'layout',
        id: 'apply-to-all-layout',
        labelText: 'Apply tile shape to all other tiles',
        draftPropagate
      })
    ])
  ]);
};

const buildDisplayTab = ({ draftLink, draftPropagate, refreshPreview }) => {
  const visualShow = checkboxControl({
    id: 'display-visual-show',
    labelText: 'Show',
    checked: draftLink.display.visual.show,
    onChange: (checked) => {
      draftLink.display.visual.show = checked;
      syncVisibility();
      refreshPreview();
    }
  });

  const visualLetter = textControl({
    id: 'display-visual-letter-text',
    value: draftLink.display.visual.letter,
    placeholder: 'E',
    labelText: 'Tile letter',
    srOnly: true,
    onChange: (value) => {
      draftLink.display.visual.letter = value;
      refreshPreview();
    }
  });

  const visualSize = sliderControl({
    id: 'display-visual-size',
    labelText: 'Text size',
    value: draftLink.display.visual.size,
    defaultValue: tileDefault.display.visual.size,
    ...TILE_MIN_MAX.visualSize,
    onChange: (value) => {
      draftLink.display.visual.size = value;
      refreshPreview();
    }
  });

  const alignment = createAlignmentPicker({
    value: draftLink.display.alignment,
    onChange: (value) => {
      draftLink.display.alignment = value;
      refreshPreview();
    }
  });

  const translateX = sliderControl({
    id: 'display-translate-x',
    labelText: 'Offset X',
    value: draftLink.display.translate.x,
    defaultValue: tileDefault.display.translate.x,
    ...TILE_MIN_MAX.translate,
    onChange: (value) => {
      draftLink.display.translate.x = value;
      refreshPreview();
    }
  });

  const translateY = sliderControl({
    id: 'display-translate-y',
    labelText: 'Offset Y',
    value: draftLink.display.translate.y,
    defaultValue: tileDefault.display.translate.y,
    ...TILE_MIN_MAX.translate,
    onChange: (value) => {
      draftLink.display.translate.y = value;
      refreshPreview();
    }
  });

  const rotate = sliderControl({
    id: 'display-rotate',
    labelText: 'Rotate',
    value: draftLink.display.rotate,
    defaultValue: tileDefault.display.rotate,
    ...TILE_MIN_MAX.rotate,
    onChange: (value) => {
      draftLink.display.rotate = value;
      refreshPreview();
    }
  });

  const visualDetails = el('div', { className: 'tile-conditional-fields' }, [
    row('Letter', 'Character displayed on the tile', visualLetter.wrap()),
    el('div', { className: 'tile-slider-rows' }, [
      visualSize.wrap(),
      translateX.wrap(),
      translateY.wrap(),
      rotate.wrap()
    ]),
    row('Alignment', 'Anchor position inside the tile', alignment)
  ]);

  const syncVisibility = () => {
    visualDetails.classList.toggle('is-hidden', !draftLink.display.visual.show);
  };

  syncVisibility();

  return el('div', { className: 'tile-tab-pane' }, [
    row('Show text', 'Display a letter or label on the tile', visualShow.wrap()),
    visualDetails,
    el('div', { className: 'settings-footer-note' }, [
      createPropagateCheckbox({
        key: 'display',
        id: 'apply-to-all-display',
        labelText: 'Apply text settings to all other tiles',
        draftPropagate
      })
    ])
  ]);
};

const buildThemeTab = ({ draftLink, draftPropagate, refreshPreview }) => {
  const backgroundColor = hexControl({
    id: 'color',
    labelText: 'Colour',
    srOnly: true,
    rgb: draftLink.background.rgb,
    defaultRgb: tileDefault.background.rgb,
    onChange: (rgb) => {
      draftLink.background.rgb = rgb;
      refreshPreview();
    }
  });

  const backgroundImageUrl = textControl({
    id: 'background-image-url',
    value: draftLink.background.imageUrl,
    placeholder: 'https://www.example.com/image.jpg',
    labelText: 'Background image URL',
    srOnly: true,
    onChange: (value) => {
      draftLink.background.imageUrl = value;
      refreshPreview();
    }
  });

  const colorRow = row('Colour', 'Solid fill for the tile', backgroundColor.wrap());
  const imageRow = stackedRow(
    'Image URL',
    backgroundImageUrl.wrap(),
    'Direct URL to an image file.'
  );

  const bgModeSwitch = createSegmented({
    value: draftLink.background.type,
    options: [
      { value: 'color', label: 'Colour' },
      { value: 'image', label: 'Image' }
    ],
    onChange: (mode) => {
      draftLink.background.type = mode;
      syncVisibility();
      refreshPreview();
    }
  });

  const accentCustom = checkboxControl({
    id: 'accent-custom',
    labelText: 'Custom',
    checked: draftLink.accent.custom,
    onChange: (checked) => {
      draftLink.accent.custom = checked;
      syncVisibility();
      refreshPreview();
    }
  });

  const accentColor = hexControl({
    id: 'accent',
    labelText: 'Text colour',
    srOnly: true,
    rgb: draftLink.accent.rgb,
    defaultRgb: tileDefault.accent.rgb,
    onChange: (rgb) => {
      draftLink.accent.rgb = rgb;
      refreshPreview();
    }
  });

  const accentRow = row('Text colour', 'Override global tile text colour', accentColor.wrap());

  const syncVisibility = () => {
    const isImageBg = draftLink.background.type === 'image';
    colorRow.classList.toggle('is-hidden', isImageBg);
    imageRow.classList.toggle('is-hidden', !isImageBg);
    accentRow.classList.toggle('is-hidden', !draftLink.accent.custom);
  };

  syncVisibility();

  return el('div', { className: 'tile-tab-pane' }, [
    row('Background', 'Solid colour or image URL', bgModeSwitch),
    colorRow,
    imageRow,
    row('Custom text colour', 'Use a unique text colour for this tile', accentCustom.wrap()),
    accentRow,
    el('div', { className: 'settings-footer-note' }, [
      createPropagateCheckbox({
        key: 'theme',
        id: 'apply-to-all-theme',
        labelText: 'Apply text colour to all other tiles',
        draftPropagate
      })
    ])
  ]);
};

export const createTileForm = ({
  link,
  position = 0,
  tileCount = 0,
  isNew = false
}) => {
  const draftLink = structuredClone(link);
  const draftPropagate = { display: false, layout: false, theme: false };
  let draftPosition = position;

  const preview = createTilePreview(draftLink);
  const refreshPreview = () => preview.update(draftLink);

  const tab = createTab({
    group: [
      {
        tabText: 'Details',
        area: buildDetailsTab({
          draftLink,
          draftPropagate,
          initialPosition: draftPosition,
          tileCount,
          isNew,
          onPositionChange: (index) => { draftPosition = index; },
          refreshPreview
        }),
        active: true
      },
      {
        tabText: 'Display',
        area: buildDisplayTab({ draftLink, draftPropagate, refreshPreview }),
        active: false
      },
      {
        tabText: 'Theme',
        area: buildThemeTab({ draftLink, draftPropagate, refreshPreview }),
        active: false
      }
    ]
  });

  const formElement = el('form', {
    className: 'tile-form',
    on: {
      keydown: (event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
        }
      }
    }
  }, [
    el('div', { className: 'tile-form-aside' }, [preview.element]),
    el('div', { className: 'tile-form-main' }, [tab.element])
  ]);

  return {
    element: formElement,
    getDraft: () => ({
      link: draftLink,
      position: draftPosition,
      propagate: draftPropagate
    })
  };
};
