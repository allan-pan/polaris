import { state } from '../state';


import { node } from '../../utility/node';
import { convertColor } from '../../utility/convertColor';
import { trimString } from '../../utility/trimString';
import { isValidString } from '../../utility/isValidString';
import { applyCSSVar } from '../../utility/applyCSSVar';
import { applyCSSClass } from '../../utility/applyCSSClass';
import { applyCSSState } from '../../utility/applyCSSState';

import WebFont from 'webfontloader';

import './index.css';

const theme = {};

theme.font = {};

theme.font.display = {
  timer: false,
  load: () => {

    const displayFont = trimString(state.get.current().theme.font.display.name);

    if (isValidString(displayFont)) {

      WebFont.load({
        // fontloading: (familyName, fvd) => { console.log('fontloading:', familyName); },
        google: { families: [trimString(displayFont) + ':100,100i,200,200i,300,300i,400,400i,500,500i,600,600i,700,700i,800,800i,900,900i'] }
      });

    };

    theme.font.display.render();

  },
  render: () => {

    const html = document.querySelector('html');

    if (isValidString(trimString(state.get.current().theme.font.display.name))) {

      html.style.setProperty('--theme-font-display-name', '"' + trimString(state.get.current().theme.font.display.name) + '", "Fjalla One", sans-serif');

    } else {

      html.style.removeProperty('--theme-font-display-name');

    };

  }
};

theme.font.ui = {
  timer: false,
  load: () => {

    const uiFont = trimString(state.get.current().theme.font.ui.name);

    if (isValidString(uiFont)) {

      WebFont.load({
        // fontloading: (familyName, fvd) => { console.log('fontloading:', familyName); },
        google: { families: [trimString(uiFont) + ':100,100i,200,200i,300,300i,400,400i,500,500i,600,600i,700,700i,800,800i,900,900i'] }
      });

    };

    theme.font.ui.render();

  },
  render: () => {

    const html = document.querySelector('html');

    if (isValidString(trimString(state.get.current().theme.font.ui.name))) {

      html.style.setProperty('--theme-font-ui-name', '"' + trimString(state.get.current().theme.font.ui.name) + '", "Open Sans", sans-serif');

    } else {

      html.style.removeProperty('--theme-font-ui-name');

    };

  }
};

theme.color = {
  render: () => {

    const html = document.querySelector('html');

    const head = document.querySelector('head');

    let shades = (state.get.current().theme.color.contrast.end - state.get.current().theme.color.contrast.start) / (state.get.current().theme.color.shades - 1);

    for (var type in state.get.current().theme.color.range) {

      for (var i = 0; i < state.get.current().theme.color.shades; i++) {

        let hsl = JSON.parse(JSON.stringify(state.get.current().theme.color.range[type]));

        hsl.l = Math.round((shades * i) + state.get.current().theme.color.contrast.start);

        let rgb = convertColor.hsl.rgb(hsl);

        for (var key in rgb) {
          html.style.setProperty(`--theme-${type}-${i + 1}-${key}`, rgb[key]);
        };

        for (var key in hsl) {
          html.style.setProperty(`--theme-${type}-${i + 1}-${key}`, hsl[key]);
        };

      };

    };

    for (let i = 1; i <= state.get.current().theme.color.shades; i++) {
      html.style.setProperty(`--theme-primary-${i}`, `var(--theme-primary-${i}-h), calc(var(--theme-primary-${i}-s) * 1%), calc(var(--theme-primary-${i}-l) * 1%)`);
    };

  }
};

theme.accent = {};

theme.background = {
  element: {
    background: node('div|class:background'),
    type: {
      theme: node('div|class:theme-background-type theme-background-type-theme'),
      accent: node('div|class:theme-background-type theme-background-type-accent'),
      color: node('div|class:theme-background-type theme-background-type-color'),
      gradient: node('div|class:theme-background-type theme-background-type-gradient'),
      image: {
        imageElement: node('div|class:theme-background-type theme-background-type-image'),
        wrap: node('div|class:theme-background-type-image-wrap'),
        accent: node('div|class:theme-background-type-image-accent'),
        vignette: node('div|class:theme-background-type-image-vignette')
      },
    }
  }
};

theme.background.area = {
  render: () => {

    const backgroundElement = node('div|class:background');

    state.get.option().theme.background.type.forEach((item, i) => {

      switch (item) {

        case 'image':

          theme.background.element.type.image.imageElement.appendChild(theme.background.element.type.image.wrap);
          theme.background.element.type.image.imageElement.appendChild(theme.background.element.type.image.accent);
          theme.background.element.type.image.imageElement.appendChild(theme.background.element.type.image.vignette);
          theme.background.element.background.appendChild(theme.background.element.type.image.imageElement);

          break;

        default:

          theme.background.element.background.appendChild(theme.background.element.type[item]);

      };

    });

    document.querySelector('body').appendChild(theme.background.element.background);

  }
};

theme.background.image = {
  render: () => {

    const html = document.querySelector('html');

    if (isValidString(state.get.current().theme.background.image.url)) {

      const allUrls = trimString(state.get.current().theme.background.image.url).split(/\s+/).filter((item) => { return item != ''; });

      html.style.setProperty('--theme-background-image', 'url("' + allUrls[Math.floor(Math.random() * allUrls.length)] + '")');

    } else {

      html.style.removeProperty('--theme-background-image');

    };

  }
};

theme.init = () => {
  theme.color.render();
  theme.font.display.load();
  theme.font.ui.load();
  theme.background.area.render();
  theme.background.image.render();
  applyCSSVar([
    'theme.accent.rgb.r',
    'theme.accent.rgb.g',
    'theme.accent.rgb.b',
    'theme.font.display.weight',
    'theme.font.display.style',
    'theme.font.ui.weight',
    'theme.font.ui.style',
    'theme.opacity.general',
    'theme.background.color.rgb.r',
    'theme.background.color.rgb.g',
    'theme.background.color.rgb.b',
    'theme.background.image.blur',
    'theme.background.image.grayscale',
    'theme.background.image.scale',
    'theme.background.image.accent',
    'theme.background.image.opacity',
    'theme.background.image.vignette.opacity',
    'theme.background.image.vignette.start',
    'theme.background.image.vignette.end',
    'theme.background.gradient.angle',
    'theme.background.gradient.start.rgb.r',
    'theme.background.gradient.start.rgb.g',
    'theme.background.gradient.start.rgb.b',
    'theme.background.gradient.end.rgb.r',
    'theme.background.gradient.end.rgb.g',
    'theme.background.gradient.end.rgb.b',
    'theme.radius',
    'theme.shadow',
    'theme.shade.opacity',
    'theme.shade.blur',
    'theme.layout.color.rgb.r',
    'theme.layout.color.rgb.g',
    'theme.layout.color.rgb.b',
    'theme.layout.color.opacity',
    'theme.layout.color.blur',
    'theme.layout.divider.size',
    'theme.header.color.rgb.r',
    'theme.header.color.rgb.g',
    'theme.header.color.rgb.b',
    'theme.header.color.hsl.h',
    'theme.header.color.hsl.s',
    'theme.header.color.hsl.l',
    'theme.header.color.opacity',
    'theme.header.search.opacity',
    'theme.bookmark.color.rgb.r',
    'theme.bookmark.color.rgb.g',
    'theme.bookmark.color.rgb.b',
    'theme.bookmark.color.opacity',
    'theme.bookmark.item.opacity',
    'theme.toolbar.opacity'
  ]);
  applyCSSClass([
    'theme.style',
    'theme.background.type',
    'theme.layout.color.by',
    'theme.header.color.by',
    'theme.bookmark.color.by'
  ]);
  applyCSSState([
    'theme.layout.divider.size'
  ]);
};

export { theme };
