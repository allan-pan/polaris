const state = {};

state.current = {};

// default settings are read from defaults.js (loaded by index.html before this script)
state.default = window.nightTabDefaults.state;

// the possible values of each setting that is applied as a CSS class on the html element
state.option = {
  layout: {
    area: {
      tile: { justify: ['left', 'center', 'right'], align: ['left', 'center', 'right'] }
    },
    alignment: ['top-left', 'top-center', 'top-right', 'center-left', 'center-center', 'center-right', 'bottom-left', 'bottom-center', 'bottom-right'],
    direction: ['horizontal', 'vertical'],
    order: ['header-tile', 'tile-header'],
    scrollbar: ['auto', 'thin', 'none']
  },
  tile: {
    item: { justify: ['left', 'center', 'right'] },
    orientation: ['top', 'bottom'],
    style: ['block', 'list']
  },
  toolbar: {
    location: ['corner'],
    position: ['top-left', 'top-right', 'bottom-right', 'bottom-left']
  },
  theme: {
    style: ['dark', 'light', 'system'],
    header: { color: { by: ['theme', 'custom'] } },
    tile: { color: { by: ['theme', 'custom'] } },
    background: { type: ['theme', 'accent', 'color', 'image'] }
  }
};

state.get = {
  current: () => { return state.current },
  default: () => { return JSON.parse(JSON.stringify(state.default)) },
  option: () => { return JSON.parse(JSON.stringify(state.option)) }
};

state.set = {
  default: () => {

    state.current = state.get.default();

  }
};

export { state };
