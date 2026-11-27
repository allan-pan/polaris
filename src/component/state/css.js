import { state } from './index';

const getPath = (object, path) => {
  if (object == null || typeof path !== 'string' || !path) {
    return undefined;
  }

  let current = object;
  for (const key of path.split('.')) {
    if (current == null || typeof current !== 'object' || !(key in current)) {
      return undefined;
    }
    current = current[key];
  }

  return current;
};

const eachStatePath = (paths, callback) => {
  const html = document.documentElement;
  const list = Array.isArray(paths) ? paths : [paths];

  list.forEach((path) => {
    callback({
      html,
      path,
      kebab: path.replace(/\./g, '-').toLowerCase(),
      value: getPath(state.current, path)
    });
  });
};

export const applyCSSVar = (paths) => {
  eachStatePath(paths, ({ html, kebab, value }) => {
    if (value !== undefined) {
      html.style.setProperty(`--${kebab}`, value);
    }
  });
};

export const applyCSSState = (paths) => {
  eachStatePath(paths, ({ html, kebab, value }) => {
    html.classList.toggle(`is-${kebab}`, Boolean(value));
  });
};

export const applyCSSClass = (paths) => {
  eachStatePath(paths, ({ html, path, kebab, value }) => {
    const options = getPath(state.option, path);
    if (Array.isArray(options)) {
      options.forEach((option) => {
        html.classList.remove(`is-${kebab}-${option}`);
      });
      if (!options.includes(value)) {
        return;
      }
    } else if (value == null || value === '') {
      return;
    }

    html.classList.add(`is-${kebab}-${value}`);
  });
};
