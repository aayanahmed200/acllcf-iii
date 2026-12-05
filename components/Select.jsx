'use client';

import { useEffect, useId, useRef, useState } from 'react';

/*
 * A dropdown that looks like the rest of the site instead of a native select.
 * Every option is a real button, so it works with a mouse and with the keyboard:
 * Enter/Space opens, arrows move, Enter picks, Escape closes.
 */
export default function Select({
  label,
  value,
  onChange,
  options,
  placeholder = 'Select',
  disabled = false
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const listRef = useRef(null);
  const id = useId();

  const chosen = options.find(option => option.value === value);
  const chosenIndex = options.findIndex(option => option.value === value);

  useEffect(() => {
    if (!open) return undefined;

    const onPointer = event => {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
    };

    document.addEventListener('mousedown', onPointer);
    return () => document.removeEventListener('mousedown', onPointer);
  }, [open]);

  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);

  useEffect(() => {
    if (open && listRef.current) listRef.current.focus({ preventScroll: true });
  }, [open]);

  function show() {
    if (disabled) return;
    setActive(chosenIndex >= 0 ? chosenIndex : 0);
    setOpen(true);
  }

  function close() {
    setOpen(false);
    if (buttonRef.current) buttonRef.current.focus({ preventScroll: true });
  }

  function pick(index) {
    const option = options[index];
    if (!option) return;
    onChange(option.value);
    close();
  }

  function onButtonKey(event) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      show();
    }
  }

  function onListKey(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActive(current => {
        const next = current + step;
        if (next < 0) return options.length - 1;
        if (next > options.length - 1) return 0;
        return next;
      });
      return;
    }
    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      setActive(event.key === 'Home' ? 0 : options.length - 1);
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      pick(active);
      return;
    }
    if (event.key === 'Tab') setOpen(false);
  }

  const labelId = `${id}-label`;

  return (
    <div className={`pick${open ? ' is-open' : ''}${disabled ? ' is-disabled' : ''}`} ref={rootRef}>
      <span className="pick-label" id={labelId}>
        {label}
      </span>

      <button
        ref={buttonRef}
        className="pick-button"
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={labelId}
        disabled={disabled}
        onClick={() => (open ? close() : show())}
        onKeyDown={onButtonKey}
      >
        <span className={chosen ? 'pick-value' : 'pick-value is-empty'}>
          {chosen ? chosen.label : placeholder}
        </span>
        <span className="pick-marker" aria-hidden="true" />
      </button>

      {open && (
        <ul
          ref={listRef}
          className="pick-list"
          role="listbox"
          tabIndex={-1}
          aria-labelledby={labelId}
          onKeyDown={onListKey}
        >
          {options.map((option, index) => (
            <li key={option.value} role="option" aria-selected={option.value === value}>
              <button
                className={`pick-option${index === active ? ' is-active' : ''}`}
                type="button"
                tabIndex={-1}
                onMouseEnter={() => setActive(index)}
                onClick={() => pick(index)}
              >
                {option.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
