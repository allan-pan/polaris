import { state } from '../state';
import { appName } from '../appName';
import { tileDefault } from '../tile/default';

const storageKey = appName;

const clearTransientState = (targetState) => {
  targetState.tile.edit = false;
};

const padTwoDigits = (value) => String(value).padStart(2, '0');

const isPlainObject = (value) => (
  value !== null && typeof value === 'object' && !Array.isArray(value)
);

const isFiniteNumber = (value) => typeof value === 'number' && Number.isFinite(value);

const matchesDefaultType = (value, defaultValue) => {
  if (typeof defaultValue === 'number') {
    return isFiniteNumber(value);
  }
  return typeof value === typeof defaultValue;
};

const applyBackup = (defaults, backup) => {
  const result = {};

  Object.keys(defaults).forEach((key) => {
    const value = backup[key];

    if (isPlainObject(defaults[key])) {
      result[key] = applyBackup(defaults[key], isPlainObject(value) ? value : {});
    } else {
      result[key] = (value === undefined || !matchesDefaultType(value, defaults[key]))
        ? defaults[key]
        : value;
    }
  });

  return result;
};

const migrateLegacyTile = (raw) => {
  if (!isPlainObject(raw)) {
    return {};
  }

  const rawVisual = raw.display?.visual;
  const isLegacyBg = isPlainObject(raw.background) && 'show' in raw.background;

  return {
    ...raw,
    display: {
      ...raw.display,
      visual: {
        ...rawVisual,
        letter: typeof rawVisual?.letter === 'string'
          ? rawVisual.letter
          : rawVisual?.letter?.text
      }
    },
    accent: {
      ...raw.accent,
      custom: typeof raw.accent?.custom === 'boolean'
        ? raw.accent.custom
        : raw.accent?.by === 'custom'
    },
    background: {
      type: isLegacyBg
        ? (raw.background.show ? 'image' : 'color')
        : raw.background?.type,
      rgb: raw.background?.rgb ?? raw.color?.rgb,
      imageUrl: typeof raw.background?.imageUrl === 'string'
        ? raw.background.imageUrl
        : raw.background?.image?.url
    },
    shape: {
      wide: Boolean(raw.shape?.wide),
      tall: Boolean(raw.shape?.tall)
    }
  };
};

// Normalizes both the current tile schema and legacy backups
const normalizeTile = (raw) => {
  const normalized = applyBackup(tileDefault, migrateLegacyTile(raw));

  if (!state.option.layout.alignment.includes(normalized.display.alignment)) {
    normalized.display.alignment = tileDefault.display.alignment;
  }

  normalized.background.type = normalized.background.type === 'image' ? 'image' : 'color';
  normalized.timestamp = isFiniteNumber(raw?.timestamp) ? raw.timestamp : null;

  return normalized;
};

const loadStored = () => {
  const stored = localStorage.getItem(storageKey) || localStorage.getItem('polaris-data');

  if (!stored) {
    return null;
  }

  try {
    return JSON.parse(stored);
  } catch (error) {
    console.error('Unable to load stored Polaris data.', error);
    return null;
  }
};

export const data = {
  // the current settings and tiles, in the same format as a backup file
  snapshot: () => {
    const savedState = structuredClone(state.current);
    clearTransientState(savedState);

    return {
      [appName]: true,
      state: savedState,
      tile: state.tiles
    };
  },
  save: () => {
    localStorage.setItem(storageKey, JSON.stringify(data.snapshot()));
  },
  export: () => {
    const now = new Date();
    const datePart = `${padTwoDigits(now.getFullYear())}.${padTwoDigits(now.getMonth() + 1)}.${padTwoDigits(now.getDate())}`;
    const timePart = `${padTwoDigits(now.getHours())} ${padTwoDigits(now.getMinutes())} ${padTwoDigits(now.getSeconds())}`;
    const fileName = `${appName} backup - ${datePart} - ${timePart}.json`;
    const dataToExport = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(data.snapshot()))}`;
    const link = document.createElement('a');

    link.setAttribute('href', dataToExport);
    link.setAttribute('download', fileName);

    document.body.appendChild(link);
    link.click();
    link.remove();
  },
  import: (text) => {
    const backup = JSON.parse(text);

    if (!isPlainObject(backup) || backup[appName] !== true || !isPlainObject(backup.state) || !Array.isArray(backup.tile)) {
      throw new Error(`This file is not a ${appName} backup.`);
    }

    localStorage.setItem(storageKey, JSON.stringify({
      [appName]: true,
      state: applyBackup(state.getDefault(), backup.state),
      tile: backup.tile.map(normalizeTile)
    }));
  },
  init: () => {
    const stored = loadStored();

    if (stored && isPlainObject(stored.state)) {
      state.current = applyBackup(state.getDefault(), stored.state);
      clearTransientState(state.current);
      const rawTiles = Array.isArray(stored.tile) ? stored.tile : window.polarisDefaults.tile;
      state.tiles = rawTiles.map(normalizeTile);
    } else {
      state.reset();
      state.tiles = window.polarisDefaults.tile.map(normalizeTile);
    }
  }
};
