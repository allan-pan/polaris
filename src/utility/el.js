const appendChild = (parent, child) => {
  if (child == null || child === false) {
    return;
  }

  if (Array.isArray(child)) {
    child.forEach((item) => appendChild(parent, item));
  } else if (child instanceof Node) {
    parent.appendChild(child);
  } else {
    parent.appendChild(document.createTextNode(String(child)));
  }
};

export const el = (tag, options, children) => {
  if (Array.isArray(options) || options instanceof Node || typeof options === 'string') {
    children = options;
    options = {};
  }

  const {
    className,
    classList,
    id,
    text,
    attrs,
    on
  } = options || {};

  const element = document.createElement(tag);

  if (id) {
    element.id = id;
  }

  if (className) {
    element.className = className;
  }

  if (classList && classList.length > 0) {
    element.classList.add(...classList);
  }

  if (attrs) {
    for (const [key, value] of Object.entries(attrs)) {
      if (value !== undefined && value !== null && value !== false) {
        element.setAttribute(key, value === true ? '' : value);
      }
    }
  }

  if (on) {
    for (const [event, handler] of Object.entries(on)) {
      if (handler) {
        element.addEventListener(event, handler);
      }
    }
  }

  if (text !== undefined && text !== null && text !== false && text !== '') {
    element.appendChild(document.createTextNode(String(text)));
  }

  appendChild(element, children);

  return element;
};

export const toggleChild = (parent, child, show) => {
  if (show) {
    if (!parent.contains(child)) {
      parent.appendChild(child);
    }
  } else if (parent.contains(child)) {
    parent.removeChild(child);
  }
};

export const setModifierClasses = (element, classMap, activeStyles = []) => {
  element.classList.remove(...Object.values(classMap));

  if (!activeStyles || activeStyles.length === 0) {
    return;
  }

  activeStyles.forEach((style) => {
    if (classMap[style]) {
      element.classList.add(classMap[style]);
    }
  });
};
