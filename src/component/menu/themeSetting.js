import { state } from '../state';
import { applyCSSVar, applyCSSClass } from '../state/css';
import { data } from '../data';
import { theme } from '../theme';

import { hexControl } from '../form';

import { el } from '../../utility/el';

const appendColorRow = (parent, { id, title, description, rgb, defaultRgb, cssVars, onRgbChange }) => {
  const control = hexControl({
    id,
    labelText: title,
    srOnly: true,
    rgb,
    defaultRgb,
    onChange: (nextRgb) => {
      onRgbChange(nextRgb);
      if (cssVars) {
        applyCSSVar(cssVars);
      }
      data.save();
    }
  });

  parent.appendChild(
    el('div', { className: 'settings-row' }, [
      el('div', { className: 'settings-row-meta' }, [
        el('span', { className: 'settings-row-title', text: title }),
        el('span', { className: 'settings-row-desc', text: description })
      ]),
      el('div', { className: 'settings-row-control' }, [control.wrap()])
    ])
  );
};

export const renderThemeSettings = (parent) => {
  const current = state.current;
  const defaults = state.getDefault();

  appendColorRow(parent, {
    id: 'theme-background-color',
    title: 'Background',
    description: 'Colour behind the entire page',
    rgb: current.theme.background.color.rgb,
    defaultRgb: defaults.theme.background.color.rgb,
    cssVars: [
      'theme.background.color.rgb.r',
      'theme.background.color.rgb.g',
      'theme.background.color.rgb.b'
    ],
    onRgbChange: (nextRgb) => {
      current.theme.background.color.rgb = nextRgb;
      current.theme.background.type = 'color';
      applyCSSClass('theme.background.type');
    }
  });

  appendColorRow(parent, {
    id: 'theme-tile-color',
    title: 'Tile island',
    description: 'Surface behind your tiles',
    rgb: current.theme.tile.color.rgb,
    defaultRgb: defaults.theme.tile.color.rgb,
    cssVars: [
      'theme.tile.color.rgb.r',
      'theme.tile.color.rgb.g',
      'theme.tile.color.rgb.b'
    ],
    onRgbChange: (nextRgb) => {
      current.theme.tile.color.rgb = nextRgb;
      current.theme.tile.color.by = 'custom';
      applyCSSClass('theme.tile.color.by');
    }
  });

  appendColorRow(parent, {
    id: 'theme-accent',
    title: 'Text colour',
    description: 'Labels and visual text on tiles',
    rgb: current.theme.accent.rgb,
    defaultRgb: defaults.theme.accent.rgb,
    onRgbChange: (nextRgb) => {
      theme.applyTileAccent(nextRgb);
    }
  });
};
