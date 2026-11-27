import { icon } from '../icon';
import { formWrap } from '../form/layout';

import { el, setModifierClasses } from '../../utility/el';

import './index.css';

const BUTTON_STYLE_CLASSES = {
  link: 'button-link',
  line: 'button-line'
};

export const createButton = ({
  text,
  srOnly = false,
  iconName,
  block = false,
  size,
  style = [],
  title,
  classList = [],
  onClick
} = {}) => {
  const classes = ['button'];
  if (block) classes.push('button-block');
  if (size === 'small') classes.push('button-small');
  classes.push(...classList);

  const children = [];
  if (iconName) {
    children.push(icon.render(iconName));
  }
  if (text) {
    children.push(el('span', {
      className: srOnly ? 'button-text sr-only' : 'button-text',
      text
    }));
  }

  const element = el('button', {
    classList: classes,
    attrs: {
      type: 'button',
      title
    },
    on: onClick ? { click: () => onClick() } : undefined
  }, children);

  const updateStyle = (styles) => setModifierClasses(element, BUTTON_STYLE_CLASSES, styles);
  updateStyle(style);

  return {
    element,
    updateStyle,
    setDisabled: (disabled) => {
      element.disabled = Boolean(disabled);
    },
    setActive: (active) => {
      element.classList.toggle('active', Boolean(active));
    },
    wrap: () => formWrap([element])
  };
};
