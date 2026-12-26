import { state } from '../state';
import { applyCSSVar, applyCSSClass, applyCSSState } from '../state/css';

import { el } from '../../utility/el';
import { rgbToHsl } from '../../utility/convertColor';
import { cleanString } from '../../utility/cleanString';

import './index.css';

// catppuccin sapphire
const ACCENT_RGB = { r: 116, g: 199, b: 236 };

const PALETTE = [
  { r: 17, g: 17, b: 27 },
  { r: 24, g: 24, b: 37 },
  { r: 30, g: 30, b: 46 },
  { r: 49, g: 50, b: 68 },
  { r: 69, g: 71, b: 90 },
  { r: 88, g: 91, b: 112 },
  { r: 108, g: 112, b: 134 },
  { r: 127, g: 132, b: 156 },
  { r: 147, g: 153, b: 178 },
  { r: 166, g: 173, b: 200 },
  { r: 186, g: 194, b: 222 },
  { r: 205, g: 214, b: 244 },
  ACCENT_RGB,
  ACCENT_RGB
];

const tileAccentListeners = [];

export const contrastTextHsl = ({ r, g, b }) => {
  const luma = (r * 0.2721 + g * 0.7152 + b * 0.1255) / 255;
  return luma > 0.55 ? '0, 0%, 0%' : '0, 0%, 100%';
};

const loadFont = (key, fallback, cssVar) => {
  const html = document.documentElement;
  const fontConfig = state.current.theme.font[key];
  const fontName = cleanString(fontConfig.name);

  if (fontName) {
    const encodedName = encodeURIComponent(fontName).replace(/%20/g, '+');
    const weight = fontConfig.weight || 400;
    const style = fontConfig.style === 'italic' ? 'i' : '';
    const link = el('link', {
      attrs: {
        rel: 'stylesheet',
        href: `https://fonts.googleapis.com/css?family=${encodedName}:${weight}${style}&display=swap`
      }
    });
    // Google Fonts returns 400 if the requested weight/style axis doesn't exist
    link.addEventListener('error', () => {
      link.href = `https://fonts.googleapis.com/css?family=${encodedName}&display=swap`;
    }, { once: true });
    document.head.appendChild(link);
    html.style.setProperty(cssVar, `"${fontName}", "${fallback}", sans-serif`);
  } else {
    html.style.removeProperty(cssVar);
  }
};

const renderPalette = () => {
  const html = document.documentElement;

  PALETTE.forEach((rgb, i) => {
    const hsl = rgbToHsl(rgb);

    for (const [key, value] of Object.entries(rgb)) {
      html.style.setProperty(`--theme-primary-${i + 1}-${key}`, value);
    }

    for (const [key, value] of Object.entries(hsl)) {
      html.style.setProperty(`--theme-primary-${i + 1}-${key}`, value);
    }
  });

  html.style.setProperty('--theme-accent-rgb-r', ACCENT_RGB.r);
  html.style.setProperty('--theme-accent-rgb-g', ACCENT_RGB.g);
  html.style.setProperty('--theme-accent-rgb-b', ACCENT_RGB.b);

  for (let i = 1; i <= state.current.theme.color.shades; i++) {
    html.style.setProperty(
      `--theme-primary-${i}`,
      `var(--theme-primary-${i}-h), calc(var(--theme-primary-${i}-s) * 1%), calc(var(--theme-primary-${i}-l) * 1%)`
    );
  }
};

const renderTileAccent = () => {
  const { r, g, b } = state.current.theme.accent.rgb;
  document.documentElement.style.setProperty('--tile-accent', `${r}, ${g}, ${b}`);
};

export const theme = {
  onTileAccentChange: (listener) => {
    tileAccentListeners.push(listener);
  },
  applyTileAccent: (nextRgb) => {
    state.current.theme.accent.rgb = nextRgb;
    renderTileAccent();
    tileAccentListeners.forEach((listener) => listener(nextRgb));
  },
  init: () => {
    renderPalette();
    loadFont('display', 'Fjalla One', '--theme-font-display-name');
    loadFont('ui', 'Open Sans', '--theme-font-ui-name');
    renderTileAccent();
    applyCSSVar([
      'theme.font.display.weight',
      'theme.font.display.style',
      'theme.font.ui.weight',
      'theme.font.ui.style',
      'theme.opacity.general',
      'theme.background.color.rgb.r',
      'theme.background.color.rgb.g',
      'theme.background.color.rgb.b',
      'theme.radius',
      'theme.shadow',
      'theme.shade.opacity',
      'theme.shade.blur',
      'theme.layout.divider.size',
      'theme.tile.color.rgb.r',
      'theme.tile.color.rgb.g',
      'theme.tile.color.rgb.b',
      'theme.tile.color.opacity',
      'theme.tile.item.opacity',
      'theme.toolbar.opacity'
    ]);
    applyCSSClass([
      'theme.background.type',
      'theme.tile.color.by'
    ]);
    applyCSSState([
      'theme.layout.divider.size',
      'theme.shade.blur'
    ]);
  }
};
