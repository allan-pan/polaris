import { state } from '../state';
import { tileDefault } from './default';

import {
  checkboxControl,
  formFieldset,
  formIndent,
  formInline,
  formLabel,
  formWrap,
  helperTextControl,
  hexControl,
  radioGridControl,
  radioItem,
  selectControl,
  sliderControl,
  textControl
} from '../form';
import { createTab } from '../tab';
import { createAlert } from '../alert';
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

const indentedBlock = (children) => formWrap([formIndent(children)]);
const indentedFieldset = (children) => formFieldset([indentedBlock(children)]);

const createPropagateAlert = ({ key, id, labelText, draftPropagate }) => {
  const checkbox = checkboxControl({
    id,
    labelText,
    checked: false,
    onChange: (checked) => {
      draftPropagate[key] = checked;
    }
  });

  return createAlert([checkbox.wrap()]);
};

const buildDetailsTab = ({ draftLink, initialPosition, tileCount, isNew, onPositionChange, refreshPreview }) => {
  const positionCount = Math.max(tileCount + (isNew ? 1 : 0), 1);
  const positionOptions = Array.from({ length: positionCount }, (_, i) => ordinalNumber(i + 1));

  const url = textControl({
    id: 'url',
    value: draftLink.url,
    placeholder: 'https://www.example.com/',
    labelText: 'URL',
    onChange: (value) => {
      draftLink.url = value;
      refreshPreview();
    }
  });

  const positionSelect = selectControl({
    id: 'position-destination',
    labelText: 'Position',
    options: positionOptions,
    selectedIndex: initialPosition,
    onChange: onPositionChange
  });

  return el('div', { className: 'tile-form-url' }, [
    indentedFieldset([url.wrap()]),
    indentedFieldset([positionSelect.wrap()])
  ]);
};

const buildDisplayTab = ({ draftLink, draftPropagate, refreshPreview }) => {
  const visualShow = checkboxControl({
    id: 'display-visual-show',
    labelText: 'Show Text',
    checked: draftLink.display.visual.show,
    onChange: (checked) => {
      draftLink.display.visual.show = checked;
      syncDisabled();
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

  const alignment = radioGridControl({
    options: ALIGNMENT_OPTIONS,
    label: 'Text alignment',
    groupName: 'display-alignment',
    value: draftLink.display.alignment,
    gridSize: '3x3',
    onChange: (value) => {
      draftLink.display.alignment = value;
      refreshPreview();
    }
  });

  const translateLabel = formLabel({
    text: 'Adjust Text position',
    noPadding: true
  });

  const translateX = sliderControl({
    id: 'display-translate-x',
    labelText: 'Horizontal',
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
    labelText: 'Vertical',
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

  const shapeWide = checkboxControl({
    id: 'shape-wide',
    labelText: 'Wide tile',
    description: 'Span across two columns.',
    checked: draftLink.shape.wide,
    onChange: (checked) => {
      draftLink.shape.wide = checked;
      refreshPreview();
    }
  });

  const shapeTall = checkboxControl({
    id: 'shape-tall',
    labelText: 'Tall tile',
    description: 'Span across two rows.',
    checked: draftLink.shape.tall,
    onChange: (checked) => {
      draftLink.shape.tall = checked;
      refreshPreview();
    }
  });

  const visualControls = [visualLetter, visualSize, translateX, translateY, rotate, alignment];
  const syncDisabled = () => {
    const hideVisual = !draftLink.display.visual.show;
    visualControls.forEach((control) => control.setDisabled(hideVisual));
    translateLabel.classList.toggle('disabled', hideVisual);
  };

  syncDisabled();

  return formFieldset([
    formWrap([
      el('h6', { className: 'mb-4', text: 'Text Settings' }),
      formIndent([
        formInline({
          gap: 'small',
          children: [visualShow.wrap(), visualLetter.wrap()]
        }),
        el('hr'),
        visualSize.wrap(),
        el('hr'),
        alignment.wrap(),
        el('hr'),
        formWrap([translateLabel]),
        translateX.wrap(),
        translateY.wrap(),
        rotate.wrap(),
        el('hr')
      ]),
      el('h6', { className: 'mb-4', text: 'Tile Shape' }),
      formIndent([
        shapeWide.wrap(),
        shapeTall.wrap(),
        el('hr'),
        createPropagateAlert({
          key: 'display',
          id: 'apply-to-all-display',
          labelText: 'Apply text settings to all other tiles',
          draftPropagate
        }),
        createPropagateAlert({
          key: 'layout',
          id: 'apply-to-all-layout',
          labelText: 'Apply tile shape to all other tiles',
          draftPropagate
        })
      ])
    ])
  ]);
};

const buildThemeTab = ({ draftLink, draftPropagate, refreshPreview }) => {
  const onBackgroundModeChange = (mode) => {
    draftLink.background.type = mode;
    syncDisabled();
    refreshPreview();
  };

  const bgColorRadio = radioItem({
    id: 'background-type-color',
    groupName: 'tile-background-type',
    value: 'color',
    labelText: 'Solid colour',
    checked: draftLink.background.type === 'color',
    onChange: onBackgroundModeChange
  });

  const bgImageRadio = radioItem({
    id: 'background-type-image',
    groupName: 'tile-background-type',
    value: 'image',
    labelText: 'Image',
    checked: draftLink.background.type === 'image',
    onChange: onBackgroundModeChange
  });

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

  const backgroundImageHelper = helperTextControl([
    'Background image only supports a direct URL to an image file.'
  ]);

  const accentCustom = checkboxControl({
    id: 'accent-custom',
    labelText: 'Custom text colour',
    checked: draftLink.accent.custom,
    onChange: (checked) => {
      draftLink.accent.custom = checked;
      syncDisabled();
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

  const syncDisabled = () => {
    const isImageBg = draftLink.background.type === 'image';
    backgroundColor.setDisabled(isImageBg);
    backgroundImageUrl.setDisabled(!isImageBg);
    backgroundImageHelper.setDisabled(!isImageBg);
    accentColor.setDisabled(!draftLink.accent.custom);
  };

  syncDisabled();

  return formFieldset([
    formWrap([
      el('h6', { className: 'mb-4', text: 'Tile Background' }),
      formIndent([
        bgColorRadio.wrap(),
        indentedBlock([backgroundColor.wrap()]),
        bgImageRadio.wrap(),
        indentedBlock([
          backgroundImageUrl.wrap(),
          backgroundImageHelper.wrap()
        ]),
        el('hr'),
        accentCustom.wrap(),
        indentedBlock([accentColor.wrap()]),
        el('hr'),
        createPropagateAlert({
          key: 'theme',
          id: 'apply-to-all-theme',
          labelText: 'Apply text colour to all other tiles',
          draftPropagate
        })
      ])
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
    el('div', { className: 'tile-form-main' }, [tab.element]),
    el('div', { className: 'tile-form-aside' }, [preview.element])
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
