import { createInput } from './fields';
import { formGroup, formLabel, formWrap } from './layout';
import { createResetButton } from './resetButton';

import { el, setModifierClasses } from '../../utility/el';
import { rgbToHex, hexToRgb } from '../../utility/convertColor';

const HEX_PATTERN = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

const INPUT_BUTTON_STYLE_CLASSES = {
  link: 'form-input-button-link',
  line: 'form-input-button-line',
  dot: 'input-color-dot'
};

export const hexControl = ({
  id = 'name',
  labelText = 'Name',
  srOnly = false,
  rgb = { r: 0, g: 0, b: 0 },
  defaultRgb,
  onChange
} = {}) => {
  const label = formLabel({
    forInput: id,
    text: labelText,
    srOnly
  });

  // input fires on every key press, so only apply complete hex codes
  const input = createInput('text', {
    id,
    classList: ['form-group-item-half'],
    attrs: {
      autocomplete: 'off',
      autocorrect: 'off',
      autocapitalize: 'off',
      spellcheck: 'false',
      value: rgbToHex(rgb),
      maxlength: 7,
      placeholder: '#000000'
    },
    eventType: 'input',
    onEvent: () => {
      const trimmed = input.value.trim();
      if (HEX_PATTERN.test(trimmed)) {
        onChange?.(hexToRgb(trimmed));
      }
    }
  });

  const reset = defaultRgb
    ? createResetButton(() => {
        const nextRgb = { ...defaultRgb };
        input.value = rgbToHex(nextRgb);
        onChange?.(nextRgb);
      })
    : null;

  return {
    wrap: () => {
      const group = formGroup({
        block: true,
        children: reset ? [input, reset.element] : [input]
      });

      return formWrap([label, group]);
    },
    setDisabled: (disabled) => {
      label.classList.toggle('disabled', disabled);
      input.disabled = disabled;
      reset?.setDisabled(disabled);
    }
  };
};

export const colorButtonControl = ({
  id = 'name',
  classList = [],
  buttonClassList = [],
  labelText = 'Name',
  srOnly = false,
  rgb = { r: 0, g: 0, b: 0 },
  style = [],
  onChange
} = {}) => {
  const input = createInput('color', {
    id,
    classList,
    attrs: { value: rgbToHex(rgb) },
    eventType: 'change',
    onEvent: () => onChange?.(hexToRgb(input.value))
  });

  const label = formLabel({
    text: labelText,
    forInput: id
  });

  const classes = ['form-input-button'];
  if (srOnly) classes.push('form-input-button-sr-only');
  classes.push(...buttonClassList);

  const element = el('div', { classList: classes }, [input, label]);
  const updateStyle = (styles) => setModifierClasses(element, INPUT_BUTTON_STYLE_CLASSES, styles);
  updateStyle(style);

  return {
    element,
    updateStyle,
    setRgb: (nextRgb) => {
      input.value = rgbToHex(nextRgb);
    }
  };
};
