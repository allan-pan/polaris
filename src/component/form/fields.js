import { el } from '../../utility/el';
import { cleanString } from '../../utility/cleanString';
import { formHelper, formLabel, formWrap } from './layout';

import './input.css';
import './input/checkbox.css';
import './input/color.css';
import './input/inputButton.css';
import './input/range.css';
import './input/select.css';
import './input/text.css';

export const createInput = (type, {
  id,
  classList = [],
  attrs = {},
  eventType = 'change',
  onEvent
} = {}) => el('input', {
  id,
  classList,
  attrs: {
    type,
    ...attrs
  },
  on: onEvent ? { [eventType]: () => onEvent() } : undefined
});

export const checkboxControl = ({
  id = 'name',
  labelText = 'name',
  description,
  checked = false,
  onChange
} = {}) => {
  const input = createInput('checkbox', {
    id,
    attrs: { checked: checked ? true : undefined },
    eventType: 'change',
    onEvent: () => onChange?.(input.checked)
  });

  const label = formLabel({
    forInput: id,
    text: labelText,
    description,
    icon: true
  });

  return {
    input,
    label,
    wrap: () => formWrap([input, label]),
    setDisabled: (disabled) => {
      input.disabled = disabled;
    }
  };
};

export const textControl = ({
  id = 'name',
  value = '',
  min,
  max,
  placeholder,
  classList = [],
  labelText = 'Name',
  srOnly = false,
  onChange
} = {}) => {
  const label = formLabel({
    forInput: id,
    text: labelText,
    srOnly
  });

  const input = createInput('text', {
    id,
    classList,
    attrs: {
      autocomplete: 'off',
      autocorrect: 'off',
      autocapitalize: 'off',
      spellcheck: 'false',
      value,
      minlength: typeof min === 'number' ? min : undefined,
      maxlength: typeof max === 'number' ? max : undefined,
      placeholder
    },
    eventType: 'input',
    onEvent: () => onChange?.(input.value)
  });

  return {
    label,
    input,
    wrap: () => formWrap([label, input]),
    setDisabled: (disabled) => {
      label.classList.toggle('disabled', disabled);
      input.disabled = disabled;
    }
  };
};

export const selectControl = ({
  id = 'name',
  options = [],
  selectedIndex = 0,
  labelText = 'name',
  srOnly = false,
  description,
  onChange
} = {}) => {
  const optionElements = options.map((item) => el('option', {
    text: item,
    attrs: {
      value: cleanString(item).replace(/\s+/g, '-').toLowerCase()
    }
  }));

  const select = el('select', {
    id,
    on: onChange ? { change: () => onChange(select.selectedIndex) } : undefined
  }, optionElements);

  if (optionElements.length > 0) {
    select.selectedIndex = selectedIndex;
  }

  const label = formLabel({
    forInput: id,
    text: labelText,
    description,
    srOnly
  });

  return {
    select,
    label,
    wrap: () => formWrap([label, select]),
    setDisabled: (disabled) => {
      label.classList.toggle('disabled', disabled);
      select.disabled = disabled;
    }
  };
};

export const helperTextControl = (lines = []) => {
  const paragraphs = lines.map((item) => formHelper({ text: item }));

  return {
    wrap: () => formWrap(paragraphs),
    setDisabled: (disabled) => {
      paragraphs.forEach((item) => item.classList.toggle('disabled', disabled));
    }
  };
};
