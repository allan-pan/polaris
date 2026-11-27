import { el } from '../../utility/el';
import { cleanString } from '../../utility/cleanString';
import { formGrid, formHelper, formLabel, formWrap } from './layout';

import './input.css';
import './input/checkbox.css';
import './input/color.css';
import './input/inputButton.css';
import './input/radio.css';
import './input/range.css';
import './input/select.css';
import './input/text.css';

const GRID_SIZE_CLASSES = {
  '3x3': 'form-grid-3x3',
  '3x1': 'form-grid-3x1',
  '1x3': 'form-grid-1x3',
  '2x2': 'form-grid-2x2'
};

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

export const radioItem = ({
  id,
  groupName,
  value,
  labelText,
  description,
  checked = false,
  srOnly = false,
  onChange
} = {}) => {
  const radio = createInput('radio', {
    id,
    attrs: {
      name: groupName,
      value,
      checked: checked ? true : undefined
    },
    eventType: 'change',
    onEvent: () => onChange?.(value)
  });

  const label = formLabel({
    forInput: id,
    text: labelText,
    description,
    srOnly,
    icon: true
  });

  return {
    radio,
    label,
    wrap: () => formWrap([radio, label]),
    setDisabled: (disabled) => {
      radio.disabled = disabled;
    }
  };
};

export const radioGridControl = ({
  options = [],
  label,
  groupName = 'group',
  value,
  gridSize = '3x3',
  onChange
} = {}) => {
  const gridElement = formGrid();
  if (GRID_SIZE_CLASSES[gridSize]) {
    gridElement.classList.add(GRID_SIZE_CLASSES[gridSize]);
  }

  const heading = label ? formLabel({ text: label }) : null;
  const items = options.map((item) => {
    const control = radioItem({
      id: item.id,
      groupName,
      value: item.value,
      labelText: item.labelText,
      description: item.description,
      checked: value === item.value,
      srOnly: true,
      onChange
    });

    const itemWrap = control.wrap();
    itemWrap.style.setProperty('--form-grid-cell', `cell-${item.position}`);
    gridElement.appendChild(itemWrap);

    return control;
  });

  return {
    items,
    wrap: () => formWrap(heading ? [heading, gridElement] : [gridElement]),
    setDisabled: (disabled) => {
      items.forEach((item) => item.setDisabled(disabled));
      gridElement.classList.toggle('disabled', disabled);
      heading?.classList.toggle('disabled', disabled);
    }
  };
};
