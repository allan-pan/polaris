import { el } from '../../utility/el';

import './shade.css';

const FOCUSABLE_SELECTOR = 'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

const openOverlays = [];

const syncPageLock = () => {
  document.documentElement.classList.toggle('is-scroll-disabled', openOverlays.length > 0);
};

const onWindowKeydown = (event) => {
  const top = openOverlays[openOverlays.length - 1];
  if (!top) {
    return;
  }

  if (event.key === 'Escape') {
    event.preventDefault();
    top.close();
  } else if (event.key === 'Tab') {
    top.trapTab(event);
  }
};

const pushOverlay = (entry) => {
  if (openOverlays.length === 0) {
    window.addEventListener('keydown', onWindowKeydown);
  }
  openOverlays.push(entry);
  syncPageLock();
};

const removeOverlay = (entry) => {
  const index = openOverlays.indexOf(entry);
  if (index !== -1) {
    openOverlays.splice(index, 1);
  }
  if (openOverlays.length === 0) {
    window.removeEventListener('keydown', onWindowKeydown);
  }
  syncPageLock();
};

const getTransitionDurationMs = (element) => {
  const durations = getComputedStyle(element).transitionDuration
    .split(',')
    .map((part) => {
      const value = parseFloat(part);
      if (!Number.isFinite(value)) return 0;
      return part.trim().endsWith('ms') ? value : value * 1000;
    });

  return Math.max(0, ...durations);
};

const createOverlayFade = (element) => {
  let delayedForceRemove = null;

  const removeIfMounted = () => {
    clearTimeout(delayedForceRemove);
    delayedForceRemove = null;
    element.removeEventListener('transitionend', onTransitionEnd);

    if (document.body.contains(element)) {
      document.body.removeChild(element);
    }
  };

  const onTransitionEnd = (event) => {
    if (event.target === element && event.propertyName === 'opacity' && Number(getComputedStyle(element).opacity) === 0) {
      removeIfMounted();
    }
  };

  const open = (beforeAppend) => {
    clearTimeout(delayedForceRemove);
    delayedForceRemove = null;
    element.classList.add('is-transparent');
    element.addEventListener('transitionend', onTransitionEnd);

    if (beforeAppend) {
      beforeAppend();
    }

    document.body.appendChild(element);
    getComputedStyle(element).opacity;

    element.classList.remove('is-transparent');
    element.classList.add('is-opaque');
  };

  const close = () => {
    element.classList.remove('is-opaque');
    element.classList.add('is-transparent');

    clearTimeout(delayedForceRemove);
    const durationMs = getTransitionDurationMs(element);
    if (durationMs === 0) {
      removeIfMounted();
    } else {
      delayedForceRemove = setTimeout(removeIfMounted, Math.ceil(durationMs) + 100);
    }
  };

  return { open, close };
};

export const createOverlay = ({
  element,
  onBeforeOpen,
  onOpen,
  onClose,
  focusTarget
}) => {
  const shadeElement = el('div', { className: 'shade' });
  const shade = createOverlayFade(shadeElement);
  const fade = createOverlayFade(element);
  let isOpen = false;
  let previousFocus = null;

  const getFocusable = () => Array.from(element.querySelectorAll(FOCUSABLE_SELECTOR));

  const trapTab = (event) => {
    const focusable = getFocusable();
    if (focusable.length === 0) {
      event.preventDefault();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    const inside = element.contains(active);

    if (event.shiftKey && (!inside || active === first || !focusable.includes(active))) {
      last.focus();
      event.preventDefault();
    } else if (!event.shiftKey && (!inside || active === last)) {
      first.focus();
      event.preventDefault();
    }
  };

  const close = () => {
    if (!isOpen) {
      return;
    }

    isOpen = false;
    shadeElement.removeEventListener('click', close);
    removeOverlay(entry);

    fade.close();
    shade.close();

    onClose?.();

    if (previousFocus?.isConnected) {
      previousFocus.focus();
    }
    previousFocus = null;
  };

  const entry = { close, trapTab };

  const open = () => {
    if (isOpen) {
      return;
    }

    isOpen = true;
    previousFocus = document.activeElement;

    fade.open(() => {
      shade.open();
      onBeforeOpen?.();
    });

    shadeElement.addEventListener('click', close);
    pushOverlay(entry);

    onOpen?.();

    if (focusTarget) {
      focusTarget().focus();
    } else {
      const focusable = getFocusable();
      if (focusable.length > 0) {
        focusable[0].focus();
      }
    }
  };

  return { open, close };
};
