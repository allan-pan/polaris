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
  draggable = false,
  maxHeadingLength = 50
} = {}) => {
  const cleanedHeading = cleanString(heading);
  const headingText = el('h1', { className: 'modal-heading-text', attrs: { tabindex: -1 } });
  const contentBody = el('div', { className: 'modal-content' });
  const contentWrapper = el('div', { className: 'modal-content-wrapper' }, [contentBody]);
  const modalElement = el('div', { className: 'modal' });

  const resolvedWidth = typeof width === 'number' ? width : (MODAL_WIDTHS[width] ?? MODAL_WIDTHS.medium);
  modalElement.style.setProperty('--modal-width', resolvedWidth);

  let overlay = null;

  if (cleanedHeading) {
    headingText.textContent = cleanedHeading.length > maxHeadingLength
      ? `${cleanString(cleanedHeading.substring(0, maxHeadingLength))}...`
      : cleanedHeading;

    const closeButton = createButton({
      text: 'Close',
      srOnly: true,
      iconName: 'cross',
      style: ['link'],
      classList: ['modal-close-button'],
      onClick: () => overlay.close()
    });

    const headingElement = el('div', {
      className: draggable ? 'modal-heading modal-heading-draggable' : 'modal-heading'
    }, [headingText, closeButton.element]);

    if (draggable) {
      let dragStart = null;
      let offsetX = 0;
      let offsetY = 0;

      headingElement.addEventListener('pointerdown', (event) => {
        if (event.button !== 0 || event.target.closest('button')) {
          return;
        }

        const rect = modalElement.getBoundingClientRect();
        dragStart = {
          x: event.clientX,
          y: event.clientY,
          originX: offsetX,
          originY: offsetY,
          minX: offsetX - rect.left + 8,
          maxX: offsetX + (window.innerWidth - rect.right) - 8,
          minY: offsetY - rect.top + 8,
          maxY: offsetY + (window.innerHeight - rect.bottom) - 8
        };

        headingElement.setPointerCapture(event.pointerId);
        modalElement.classList.add('is-dragging');
      });

      headingElement.addEventListener('pointermove', (event) => {
        if (!dragStart) {
          return;
        }

        const dx = event.clientX - dragStart.x;
        const dy = event.clientY - dragStart.y;
        offsetX = Math.max(dragStart.minX, Math.min(dragStart.maxX, dragStart.originX + dx));
        offsetY = Math.max(dragStart.minY, Math.min(dragStart.maxY, dragStart.originY + dy));

        modalElement.style.setProperty('--modal-drag-x', `${Math.round(offsetX)}px`);
        modalElement.style.setProperty('--modal-drag-y', `${Math.round(offsetY)}px`);
      });

      const endDrag = (event) => {
        if (!dragStart) {
          return;
        }
        dragStart = null;
        if (headingElement.hasPointerCapture(event.pointerId)) {
          headingElement.releasePointerCapture(event.pointerId);
        }
        modalElement.classList.remove('is-dragging');
      };

      headingElement.addEventListener('pointerup', endDrag);
      headingElement.addEventListener('pointercancel', endDrag);
    }

    modalElement.appendChild(headingElement);
  }

  if (content) {
    contentBody.appendChild(
      typeof content === 'string' ? el('p', { text: content }) : content
    );
  }

  const makeControlButton = (text, action, extraClasses = []) => createButton({
    text,
    block: false,
    classList: ['modal-control-button', ...extraClasses],
    onClick: () => {
      action?.();
      overlay.close();
    }
  });

  const controlButtons = [];

  if (cancelText) {
    controlButtons.push(makeControlButton(cancelText, cancelAction, ['modal-control-secondary']).element);
  }

  if (successText) {
    controlButtons.push(makeControlButton(successText, successAction, ['modal-control-primary']).element);
  }

  const controlBar = el('div', { className: 'modal-control' }, controlButtons);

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
