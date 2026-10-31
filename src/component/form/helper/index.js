import { node } from '../../../utility/node';

import './index.css';

export const helper = function({
  text = 'text',
  complexText = false,
  classList = []
} = {}) {

  const helper = node('p|class:form-helper-item');

  if (text) {

    helper.appendChild(document.createTextNode(text));

  };

  if (classList.length > 0) {

    classList.forEach((item, i) => {
      helper.classList.add(item);
    });

  };

  return helper;

};
