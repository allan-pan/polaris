import { createButton } from '../button';
import { createOverlay } from '../overlay';

import { el } from '../../utility/el';
import { cleanString } from '../../utility/cleanString';

import './index.css';

const MODAL_WIDTHS = {
  small: 30,
  medium: 50,
  large: 70
};

export const createModal = ({
  heading,
  content,
  openAction,
  successText = 'OK',
  successAction,
  cancelText = 'Cancel',
  cancelAction,
  closeAction,
  width = 'medium',
  maxHeight = false,
  maxHeadingLength = 50
} = {}) => {
  const cleanedHeading = cleanString(heading);
  const headingText = el('h1', { className: 'modal-heading-text', attrs: { tabindex: -1 } });
  const contentBody = el('div', { className: 'modal-content' });
  const contentWrapper = el('div', { className: 'modal-content-wrapper' }, [contentBody]);
  const modalElement = el('div', {
    classList: maxHeight ? ['modal', 'modal-max-height'] : ['modal']
  });

  const resolvedWidth = typeof width === 'number' ? width : (MODAL_WIDTHS[width] ?? MODAL_WIDTHS.medium);
  modalElement.style.setProperty('--modal-width', resolvedWidth);

  if (cleanedHeading) {
    headingText.textContent = cleanedHeading.length > maxHeadingLength
      ? `${cleanString(cleanedHeading.substring(0, maxHeadingLength))}...`
      : cleanedHeading;
    contentBody.appendChild(el('div', { className: 'modal-heading' }, [headingText]));
  }

  if (content) {
    contentBody.appendChild(
      typeof content === 'string' ? el('p', { text: content }) : content
    );
  }

  let overlay = null;

  const makeControlButton = (text, action) => createButton({
    text,
    block: false,
    style: ['line'],
    classList: ['modal-control-button'],
    onClick: () => {
      action?.();
      overlay.close();
    }
  });

  const cancelButton = makeControlButton(cancelText, cancelAction);
  const successButton = makeControlButton(successText, successAction);
  const controlBar = el('div', { className: 'modal-control' }, [
    cancelButton.element,
    successButton.element
  ]);

  modalElement.appendChild(contentWrapper);
  modalElement.appendChild(controlBar);

  overlay = createOverlay({
    element: modalElement,
    onOpen: openAction,
    onClose: closeAction,
    focusTarget: cleanedHeading ? () => headingText : undefined
  });

  return {
    open: overlay.open,
    close: overlay.close
  };
};
