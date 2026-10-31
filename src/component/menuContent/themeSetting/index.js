import { state } from '../../state';
import { toolbar } from '../../toolbar';
import { bookmark } from '../../bookmark';

import { Control_hex } from '../../control/hex';

import { node } from '../../../utility/node';
import { applyCSSVar } from '../../../utility/applyCSSVar';
import { applyCSSClass } from '../../../utility/applyCSSClass';

const themeSetting = {};

themeSetting.control = {
  accent: {},
  background: {}
};

// Text colour used by bookmark labels and visual text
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
      html.style.setProperty('--bookmark-accent-rgb-r', accent.r);
      html.style.setProperty('--bookmark-accent-rgb-g', accent.g);
      html.style.setProperty('--bookmark-accent-rgb-b', accent.b);
      bookmark.render();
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
      toolbar.current.update.style();
    }
  });

  parent.appendChild(
    node('div', [
      themeSetting.control.background.color.wrap()
    ])
  );

};

// Bookmarks: the colour of the surface that contains the bookmark tiles
themeSetting.bookmarks = (parent) => {

  themeSetting.control.bookmarks = {};

  themeSetting.control.bookmarks.color = new Control_hex({
    object: state.get.current(),
    path: 'theme.bookmark.color',
    id: 'theme-bookmark-color',
    labelText: 'Bookmark island colour',
    defaultValue: state.get.default().theme.bookmark.color.rgb,
    action: () => {
      applyCSSVar([
        'theme.bookmark.color.rgb.r',
        'theme.bookmark.color.rgb.g',
        'theme.bookmark.color.rgb.b'
      ]);
      applyCSSClass('theme.bookmark.color.by');
    }
  });

  parent.appendChild(
    node('div', [
      themeSetting.control.bookmarks.color.wrap()
    ])
  );

};

themeSetting.theming = (parent) => {
  themeSetting.background(parent);
  parent.appendChild(node('hr'));
  themeSetting.bookmarks(parent);
  parent.appendChild(node('hr'));
  themeSetting.accent(parent);
};

export { themeSetting };
