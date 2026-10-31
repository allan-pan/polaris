import { state } from '../../state';
import { data } from '../../data';
import { toolbar } from '../../toolbar';
import { tile } from '../../tile';

import { Control_hex } from '../../control/hex';

import { node } from '../../../utility/node';
import { applyCSSVar } from '../../../utility/applyCSSVar';
import { applyCSSClass } from '../../../utility/applyCSSClass';

const themeSetting = {};

themeSetting.control = {
  accent: {},
  background: {}
};

// Text colour used by tile labels and visual text
themeSetting.accent = (parent) => {

  themeSetting.control.accent.color = new Control_hex({
    object: state.get.current(),
    path: 'theme.accent',
    id: 'theme-accent',
    labelText: 'Text colour',
    defaultValue: state.get.default().theme.accent.rgb,
    action: () => {
      const html = document.querySelector('html');
      const accent = state.get.current().theme.accent.rgb;
      html.style.setProperty('--tile-accent-rgb-r', accent.r);
      html.style.setProperty('--tile-accent-rgb-g', accent.g);
      html.style.setProperty('--tile-accent-rgb-b', accent.b);
      tile.render();
      data.save();
      toolbar.current.update.style();
    }
  });

  parent.appendChild(
    node('div', [
      themeSetting.control.accent.color.wrap()
    ])
  );

};

// Background: the colour behind the whole page
themeSetting.background = (parent) => {

  state.get.current().theme.background.type = 'color';
  applyCSSClass('theme.background.type');

  themeSetting.control.background.color = new Control_hex({
    object: state.get.current(),
    path: 'theme.background.color',
    id: 'theme-background-color',
    labelText: 'Background colour',
    defaultValue: state.get.default().theme.background.color.rgb,
    action: () => {
      applyCSSVar([
        'theme.background.color.rgb.r',
        'theme.background.color.rgb.g',
        'theme.background.color.rgb.b'
      ]);
      data.save();
      toolbar.current.update.style();
    }
  });

  parent.appendChild(
    node('div', [
      themeSetting.control.background.color.wrap()
    ])
  );

};

// Tiles: the colour of the surface that contains the tile tiles
themeSetting.tiles = (parent) => {

  themeSetting.control.tiles = {};

  themeSetting.control.tiles.color = new Control_hex({
    object: state.get.current(),
    path: 'theme.tile.color',
    id: 'theme-tile-color',
    labelText: 'Tile island colour',
    defaultValue: state.get.default().theme.tile.color.rgb,
    action: () => {
      applyCSSVar([
        'theme.tile.color.rgb.r',
        'theme.tile.color.rgb.g',
        'theme.tile.color.rgb.b'
      ]);
      applyCSSClass('theme.tile.color.by');
      data.save();
    }
  });

  parent.appendChild(
    node('div', [
      themeSetting.control.tiles.color.wrap()
    ])
  );

};

themeSetting.theming = (parent) => {
  themeSetting.background(parent);
  parent.appendChild(node('hr'));
  themeSetting.tiles(parent);
  parent.appendChild(node('hr'));
  themeSetting.accent(parent);
};

export { themeSetting };
