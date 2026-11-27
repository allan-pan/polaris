import { createInput } from './fields';
import { formGroup, formInline, formLabel, formWrap } from './layout';
import { createResetButton } from './resetButton';

const clamp = (value, min, max) => {
  if (Number.isNaN(value) || value < min) return min;
  if (value > max) return max;
  return value;
};

export const sliderControl = ({
  id = 'name',
  labelText = 'Name',
  value = 0,
  defaultValue,
  min = 0,
  max = 100,
  step = 1,
  onChange
} = {}) => {
  let currentValue = clamp(value, min, max);
  let delayedSync = null;

  const label = formLabel({
    forInput: id,
    text: labelText,
    noPadding: true,
    classList: ['form-slider-label', 'form-group-item-medium']
  });

  const syncInputs = () => {
    clearTimeout(delayedSync);
    delayedSync = null;
    range.value = currentValue;
    number.value = currentValue;
  };

  const range = createInput('range', {
    id,
    classList: ['form-group-item-grow'],
    attrs: {
      min,
      max,
      step,
      value: currentValue
    },
    eventType: 'input',
    onEvent: () => {
      currentValue = clamp(Number(range.value), min, max);
      clearTimeout(delayedSync);
      delayedSync = null;
      number.value = currentValue;
      onChange?.(currentValue);
    }
  });

  const number = createInput('number', {
    classList: ['form-group-item-small'],
    attrs: {
      min,
      max,
      step,
      value: currentValue
    },
    eventType: 'input',
    onEvent: () => {
      const raw = number.value.trim();
      if (raw === '' || raw === '-' || raw === '+') {
        clearTimeout(delayedSync);
        delayedSync = null;
        return;
      }

      const parsed = Number(raw);
      if (!Number.isFinite(parsed)) {
        return;
      }

      currentValue = clamp(parsed, min, max);
      range.value = currentValue;
      onChange?.(currentValue);

      clearTimeout(delayedSync);
      delayedSync = setTimeout(() => {
        delayedSync = null;
        if (number.isConnected) {
          number.value = currentValue;
        }
      }, 2000);
    }
  });

  number.addEventListener('blur', syncInputs);

  const reset = typeof defaultValue === 'number'
    ? createResetButton(() => {
        currentValue = clamp(defaultValue, min, max);
        syncInputs();
        onChange?.(currentValue);
      })
    : null;

  return {
    wrap: () => {
      const group = formGroup({
        children: reset ? [number, reset.element] : [number]
      });

      const inline = formInline({
        block: true,
        gap: 'small',
        children: [label, range, group]
      });

      return formWrap([inline]);
    },
    setDisabled: (disabled) => {
      label.classList.toggle('disabled', disabled);
      range.disabled = disabled;
      number.disabled = disabled;
      reset?.setDisabled(disabled);
    }
  };
};
