import * as form from '../../form';

import { Button } from '../../button';

import { get } from '../../../utility/get';
import { set } from '../../../utility/set';
import { convertColor } from '../../../utility/convertColor';

// A hex code input for one colour. Use mode 'primary' for the hue and saturation of the primary colour,
// which is shown as a hex code at 50% lightness.
export const Control_hex = function({
  object = {},
  path = false,
  mode = 'colour',
  id = 'name',
  labelText = 'Name',
  srOnly = false,
  hsl = false,
  defaultValue = false,
  action = false
} = {}) {

  const isValidHex = (value) => {
    return /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value.trim());
  };

  const normaliseHex = (value) => {
    let hex = value.trim().replace(/^#/, '');
    if (hex.length === 3) {
      hex = hex.split('').map((c) => c + c).join('');
    };
    return '#' + hex.toLowerCase();
  };

  const primaryToHex = (primary) => {
    return convertColor.rgb.hex(convertColor.hsl.rgb({ h: primary.h, s: primary.s, l: 50 }));
  };

  // the hex code for the value currently stored
  const currentHex = () => {
    if (mode === 'primary') {
      return primaryToHex(get({ object: object, path: path }));
    };
    return convertColor.rgb.hex(get({ object: object, path: path + '.rgb' }));
  };

  // store a hex code as the value
  const applyHex = (hex) => {
    const rgb = convertColor.hex.rgb(hex);
    if (mode === 'primary') {
      const hsl = convertColor.rgb.hsl(rgb);
      set({ object: object, path: path + '.h', value: hsl.h });
      set({ object: object, path: path + '.s', value: hsl.s });
    } else {
      set({ object: object, path: path + '.rgb', value: rgb });
      if (hsl) {
        set({ object: object, path: path + '.hsl', value: convertColor.rgb.hsl(rgb) });
      };
    };
  };

  const defaultHex = () => {
    if (mode === 'primary') {
      return primaryToHex(defaultValue);
    };
    return convertColor.rgb.hex(defaultValue);
  };

  this.label = form.label({
    forInput: id,
    text: labelText
  });

  if (srOnly) {
    this.label.classList.add('sr-only');
  };

  // the input fires on every key press, so only a complete hex code is applied
  this.text = form.input.text({
    id: id,
    value: currentHex(),
    max: 7,
    classList: ['form-group-item-half'],
    placeholder: '#000000',
    func: () => {
      if (isValidHex(this.text.value)) {
        applyHex(normaliseHex(this.text.value));
        if (action) { action(); };
      };
    }
  });

  this.reset = new Button({
    text: false,
    iconName: 'replay',
    style: ['line'],
    classList: ['form-group-item-small'],
    title: 'Reset to default',
    func: () => {
      applyHex(defaultHex());
      this.update();
      if (action) { action(); };
    }
  });

  this.update = () => {
    this.text.value = currentHex();
  };

  this.disable = () => {
    this.label.classList.add('disabled');
    this.text.disabled = true;
    this.reset.disable();
  };

  this.enable = () => {
    this.label.classList.remove('disabled');
    this.text.disabled = false;
    this.reset.enable();
  };

  this.wrap = () => {

    const formGroup = form.group({
      block: true,
      children: [
        this.text
      ]
    });

    if (defaultValue) {
      formGroup.appendChild(this.reset.button);
    };

    return form.wrap({
      children: [
        this.label,
        formGroup
      ]
    });

  };

};
