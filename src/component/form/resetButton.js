import { createButton } from '../button';

export const createResetButton = (onReset) => createButton({
  text: 'Reset to default',
  srOnly: true,
  iconName: 'replay',
  style: ['line'],
  classList: ['form-group-item-small'],
  title: 'Reset to default',
  onClick: onReset
});
