'use client';

export default function PrintButton() {
  return (
    <button type="button" className="button print-now" onClick={() => window.print()}>
      Print all sheets
    </button>
  );
}
