
import * as form from '../../form';


import { get } from '../../../utility/get';
import { set } from '../../../utility/set';

export const Control_select = function({
  option = [],
  selected = 0,
  object = {},
  id = 'name',
  path = false,
  labelText = 'name',
  srOnly = false,
  description = false,
  action = false
} = {}) {

  this.select = form.input.select({
    id: id,
    option: option,
    selected: selected,
    func: () => {

      set({ object: object, path: path, value: this.select.selectedIndex });

      if (action) { action(); };

    }
  });

  this.label = form.label({
    forInput: id,
    text: labelText,
    description: description
  });

  if (srOnly) {
    this.label.classList.add('sr-only')
  };

  this.update = () => {
    this.select.selectedIndex = get({
      object: object,
      path: path
    });
  };

  this.selected = () => {
    return this.select.selectedIndex;
  };

  this.wrap = () => {
    return form.wrap({
      children: [
        this.label,
        this.select
      ]
    })
  };

  this.disable = () => {
    this.label.classList.add('disabled');
    this.select.disabled = true;
  };

  this.enable = () => {
    this.label.classList.remove('disabled');
    this.select.disabled = false;
  };

};
