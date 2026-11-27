// default settings and tiles are read from defaults.js (loaded by index.html before this script)
const defaultState = window.polarisDefaults.state;

export const state = {
  current: {},
  tiles: [],
  // the possible values of each setting that is applied as a CSS class on the html element
  option: {
    layout: {
      area: {
        tile: { justify: ['left', 'center', 'right'] }
      },
      alignment: [
        'top-left', 'top-center', 'top-right',
        'center-left', 'center-center', 'center-right',
        'bottom-left', 'bottom-center', 'bottom-right'
      ],
      breakpoint: ['xs', 'sm', 'md', 'lg', 'xl', 'xxl'],
      direction: ['horizontal', 'vertical'],
      order: ['header-tile', 'tile-header'],
      scrollbar: ['auto', 'thin', 'none']
    },
    tile: {
      orientation: ['top', 'bottom'],
      style: ['block', 'list']
    },
    toolbar: {
      location: ['corner'],
      position: ['top-left', 'top-right', 'bottom-right', 'bottom-left']
    },
    theme: {
      tile: { color: { by: ['theme', 'custom'] } },
      background: { type: ['theme', 'accent', 'color'] }
    }
  },
  getDefault: () => structuredClone(defaultState),
  reset: () => {
    state.current = structuredClone(defaultState);
  }
};
