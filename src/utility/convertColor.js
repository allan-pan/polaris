export const rgbToHsl = (rgb) => {
  const r = rgb.r / 255;
  const g = rgb.g / 255;
  const b = rgb.b / 255;
  const min = Math.min(r, g, b);
  const max = Math.max(r, g, b);
  const delta = max - min;
  let h;
  let s;

  if (max === min) {
    h = 0;
  } else if (r === max) {
    h = (g - b) / delta;
  } else if (g === max) {
    h = 2 + (b - r) / delta;
  } else {
    h = 4 + (r - g) / delta;
  }

  h = Math.min(h * 60, 360);

  if (h < 0) {
    h += 360;
  }

  const l = (min + max) / 2;

  if (max === min) {
    s = 0;
  } else if (l <= 0.5) {
    s = delta / (max + min);
  } else {
    s = delta / (2 - max - min);
  }

  return {
    h: Math.round(h),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
};

export const rgbToHex = ({ r, g, b }) => {
  const integer =
    ((Math.round(r) & 0xFF) << 16) +
    ((Math.round(g) & 0xFF) << 8) +
    (Math.round(b) & 0xFF);

  return `#${integer.toString(16).padStart(6, '0')}`;
};

export const hexToRgb = (hex) => {
  const match = String(hex).match(/[a-f0-9]{6}|[a-f0-9]{3}/i);

  if (!match) {
    return { r: 0, g: 0, b: 0 };
  }

  let colorString = match[0];

  if (colorString.length === 3) {
    colorString = colorString
      .split('')
      .map((char) => char + char)
      .join('');
  }

  const integer = parseInt(colorString, 16);

  return {
    r: (integer >> 16) & 0xFF,
    g: (integer >> 8) & 0xFF,
    b: integer & 0xFF
  };
};
