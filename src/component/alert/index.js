import { formWrap } from '../form/layout';
import { el } from '../../utility/el';

import './index.css';

export const createAlert = (children = []) => formWrap([
  el('div', { className: 'alert' }, [
    el('div', { className: 'alert-body' }, [
      el('div', { className: 'alert-message' }, children)
    ])
  ])
]);
