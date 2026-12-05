'use client';

import { useEffect } from 'react';

const PHOTO = '.gallery-item img, .council-photo img';

function onPhoto(event) {
  return event.target instanceof HTMLImageElement && event.target.matches(PHOTO);
}

export default function ImageGuard() {
  useEffect(() => {
    function blockDrag(event) {
      if (onPhoto(event)) event.preventDefault();
    }

    function blockMenu(event) {
      if (onPhoto(event)) event.preventDefault();
    }

    function blockSelect(event) {
      if (onPhoto(event)) event.preventDefault();
    }

    document.addEventListener('dragstart', blockDrag);
    document.addEventListener('contextmenu', blockMenu);
    document.addEventListener('selectstart', blockSelect);

    return () => {
      document.removeEventListener('dragstart', blockDrag);
      document.removeEventListener('contextmenu', blockMenu);
      document.removeEventListener('selectstart', blockSelect);
    };
  }, []);

  return null;
}
