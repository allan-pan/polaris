import { el } from '../../utility/el';

import './form.css';
import './group.css';
import './inline.css';
import './label.css';

const GROUP_DIRECTION_CLASSES = {
  horizontal: 'form-group-horizontal',
  vertical: 'form-group-vertical'
};

const GROUP_JUSTIFY_CLASSES = {
  left: 'form-group-justify-left',
  right: 'form-group-justify-right',
  'space-between': 'form-group-justify-space-between'
};

const INLINE_DIRECTION_CLASSES = {
  horizontal: 'form-inline-horizontal',
  vertical: 'form-inline-vertical'
};

const INLINE_GAP_CLASSES = {
  small: 'form-inline-gap-small',
  medium: 'form-inline-gap-medium',
  large: 'form-inline-gap-large'
};

const INLINE_JUSTIFY_CLASSES = {
  left: 'form-inline-justify-left',
  center: 'form-inline-justify-center',
  right: 'form-inline-justify-right'
};

export const formFieldset = (children) => el('fieldset', { className: 'form-fieldset' }, children);
export const formGrid = (children) => el('div', { className: 'form-grid' }, children);
export const formIndent = (children) => el('div', { className: 'form-indent' }, children);
export const formWrap = (children) => el('div', { className: 'form-wrap' }, children);

export const formHelper = ({ text = '', classList = [] } = {}) => el('p', {
  classList: ['form-helper-item', ...classList],
  text
});

export const formGroup = ({
  direction = 'horizontal',
  reverse = false,
  block = false,
  border = false,
  justify = 'left',
  children
} = {}) => {
  const classes = ['form-group'];
  if (GROUP_DIRECTION_CLASSES[direction]) classes.push(GROUP_DIRECTION_CLASSES[direction]);
  if (reverse) classes.push('form-group-reverse');
  if (block) classes.push('form-group-block');
  if (border) classes.push('form-group-border');
  if (GROUP_JUSTIFY_CLASSES[justify]) classes.push(GROUP_JUSTIFY_CLASSES[justify]);

  return el('div', { classList: classes }, children);
};

export const formInline = ({
  direction = 'horizontal',
  reverse = false,
  block = false,
  wrap = false,
  justify = 'left',
  gap = 'medium',
  equalGap = false,
  children
} = {}) => {
  const classes = ['form-inline'];
  if (INLINE_DIRECTION_CLASSES[direction]) classes.push(INLINE_DIRECTION_CLASSES[direction]);
  if (INLINE_GAP_CLASSES[gap]) classes.push(INLINE_GAP_CLASSES[gap]);
  if (equalGap) classes.push('form-inline-gap-equal');
  if (INLINE_JUSTIFY_CLASSES[justify]) classes.push(INLINE_JUSTIFY_CLASSES[justify]);
  if (reverse) classes.push('form-inline-reverse');
  if (block) classes.push('form-inline-block');
  if (wrap) classes.push('form-inline-wrap');

  return el('div', { classList: classes }, children);
};

export const formLabel = ({
  forInput,
  text,
  description,
  srOnly = false,
  icon = false,
  noPadding = false,
  classList = []
} = {}) => {
  const classes = [...classList];
  if (noPadding) classes.push('label-no-padding');
  if (srOnly && !icon) classes.push('sr-only');

  const blockItems = [];
  if (text) {
    blockItems.push(el('span', { className: 'label-block-item', text }));
  }

  if (description) {
    const descriptions = Array.isArray(description)
      ? description
      : typeof description === 'string' ? [description] : [];

    descriptions.forEach((item) => {
      blockItems.push(el('span', { className: 'label-block-item small muted', text: item }));
    });
  }

  const children = [];
  if (icon) {
    children.push(el('span', { className: 'label-icon' }));
  }
  if (blockItems.length > 0) {
    children.push(el('span', {
      className: srOnly && icon ? 'label-block sr-only' : 'label-block'
    }, blockItems));
  }

  return el('label', {
    classList: classes,
    attrs: { for: forInput }
  }, children);
};
