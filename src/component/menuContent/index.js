import { data } from '../data';
import { themeSetting } from './themeSetting';
import { dataSetting } from './dataSetting';

import { node } from '../../utility/node';

import './index.css';

export const MenuContent = function({
  activeNavData = {},
  container = false
} = {}) {

  this.element = {
    content: (name) => {
      return node('div|id:menu-content-item-' + this.makeId(name) + ',class:menu-content-item');
    },
    header: (name) => {
      return node('div|class:menu-item-header', [
        node('h1:' + name + '|class:menu-item-header-text')
      ]);
    },
    form: ({ indent = false } = {}) => {

      const formElement = node('div|class:menu-item-form');

      if (indent) {
        formElement.classList.add('menu-item-form-indent');
      };

      return formElement;
    }
  };

  this.content = () => {

    activeNavData.sub.forEach((item, i) => {

      const menuContentItem = this.element.content(item);

      menuContentItem.appendChild(this.element.header(item));

      const formElement = this.element.form({ indent: true });

      switch (this.makeId(activeNavData.name)) {

        case 'theme':
          themeSetting[this.makeId(item)](formElement);
          break;

        case 'data':
          dataSetting[this.makeId(item)](formElement);
          break;

      };

      menuContentItem.appendChild(formElement);

      container.appendChild(menuContentItem);

    });


  };

  this.makeId = (name) => {
    return name.split(' ')[0].toLowerCase();
  };

};
