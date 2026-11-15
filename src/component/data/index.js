import { state } from '../state';
import { tile } from '../tile';
import { appName } from '../appName';

import { dateTime } from '../../utility/dateTime';

const data = {};
const storageKey = appName;

data.set = (key, value) => {
  localStorage.setItem(key, value);
};

data.get = (key) => {
  return localStorage.getItem(key);
};

// the current settings and tiles, in the same format as a backup file
data.snapshot = () => {
  const savedState = JSON.parse(JSON.stringify(state.get.current()));
  savedState.modal = false;
  savedState.menu = false;
  savedState.tile.edit = false;
  savedState.tile.add = false;

  return {
    [appName]: true,
    state: savedState,
    tile: tile.all
  };
};

data.save = () => {
  data.set(storageKey, JSON.stringify(data.snapshot()));
};

data.load = () => {
  const stored = data.get(storageKey) || data.get('polaris-data');

  if (!stored) {
    return null;
  };

  try {
    return JSON.parse(stored);
  } catch (error) {
    console.error('Unable to load stored Polaris data.', error);
    return null;
  };
};

data.export = () => {

  let timestamp = dateTime();

  const leadingZero = (value) => {
    if (value < 10) {
      value = '0' + value;
    };
    return value;
  };

  timestamp.hours = leadingZero(timestamp.hours);
  timestamp.minutes = leadingZero(timestamp.minutes);
  timestamp.seconds = leadingZero(timestamp.seconds);
  timestamp.date = leadingZero(timestamp.date);
  timestamp.month = leadingZero(timestamp.month + 1);
  timestamp.year = leadingZero(timestamp.year);
  timestamp = timestamp.year + '.' + timestamp.month + '.' + timestamp.date + ' - ' + timestamp.hours + ' ' + timestamp.minutes + ' ' + timestamp.seconds;

  const fileName = appName + ' backup - ' + timestamp + '.json';

  const dataToExport = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(data.snapshot()));

  const link = document.createElement('a');

  link.setAttribute('href', dataToExport);

  link.setAttribute('download', fileName);

  link.addEventListener('click', () => { link.remove(); });

  document.querySelector('body').appendChild(link);

  link.click();

};

const isPlainObject = (value) => {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
};


const applyBackup = (defaults, backup) => {
  const result = {};

  Object.keys(defaults).forEach((key) => {
    const value = backup[key];

    if (isPlainObject(defaults[key])) {
      result[key] = applyBackup(defaults[key], isPlainObject(value) ? value : {});
    } else {
      result[key] = (value === undefined || typeof value !== typeof defaults[key]) ? defaults[key] : value;
    };
  });

  return result;
};


data.import = (text) => {

  const backup = JSON.parse(text);

  if (!isPlainObject(backup) || backup[appName] !== true || !isPlainObject(backup.state) || !Array.isArray(backup.tile)) {
    throw new Error('This file is not a ' + appName + ' backup.');
  };

  data.set(storageKey, JSON.stringify({
    [appName]: true,
    state: applyBackup(state.get.default(), backup.state),
    tile: backup.tile
  }));

};

data.init = () => {
  const stored = data.load();

  if (stored) {
    state.current = stored.state;
    state.current.modal = false;
    state.current.menu = false;
    state.current.tile.edit = false;
    state.current.tile.add = false;
    tile.all = stored.tile;
  } else {
    state.set.default();
  };
};

export { data };
