import { state } from '../state';
import { applyCSSVar, applyCSSClass } from '../state/css';
import { data } from '../data';
import { theme } from '../theme';

import { hexControl } from '../form';

import { el } from '../../utility/el';

const appendColorControl = (parent, { id, labelText, rgb, defaultRgb, cssVars, onRgbChange }) => {
  const control = hexControl({
    id,
    labelText,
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

  parent.appendChild(el('div', [control.wrap()]));
};

export const renderThemeSettings = (parent) => {
  const current = state.current;
  const defaults = state.getDefault();

  // Background: the colour behind the whole page
  appendColorControl(parent, {
    id: 'theme-background-color',
    labelText: 'Background colour',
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

  parent.appendChild(el('hr'));

  // Tiles: the colour of the surface that contains the tiles
  appendColorControl(parent, {
    id: 'theme-tile-color',
    labelText: 'Tile island colour',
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

  parent.appendChild(el('hr'));

  // Text colour used by tile labels and visual text
  appendColorControl(parent, {
    id: 'theme-accent',
    labelText: 'Text colour',
    rgb: current.theme.accent.rgb,
    defaultRgb: defaults.theme.accent.rgb,
    onRgbChange: (nextRgb) => {
      theme.applyTileAccent(nextRgb);
    }
  });
};
