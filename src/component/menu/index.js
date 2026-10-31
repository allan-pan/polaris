import { state } from '../state';

import { MenuFrame } from '../menuFrame';


const menu = {};

menu.navData = [
  { name: 'Settings', active: true, overscroll: true, sub: ['Theming', 'Backup'] }
];

menu.element = {
  frame: null
};

menu.open = (name) => {

  menu.element.frame = new MenuFrame({
    navData: menu.navData
  });

  if (name) {

    menu.element.frame.menuNav.state.toggle(name);

  };

  menu.element.frame.open();

};

menu.close = () => {

  if (menu.element.frame) {
    menu.element.frame.close();
  };

};

menu.toggle = () => {

  if (state.get.current().menu) {
    menu.close();
  } else {
    menu.open();
  };

};

export { menu };
