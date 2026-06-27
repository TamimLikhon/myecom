'use client';

interface QuantityStepperProps {
  value: number;
  min?: number;
  max: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}

export default function QuantityStepper({
  value,
  min = 1,
  max,
  onChange,
  disabled = false,
}: QuantityStepperProps) {
  const clampedMax = Math.max(min, Math.min(max, 99));
  const dec = () => onChange(Math.max(min, value - 1));
  const inc = () => onChange(Math.min(clampedMax, value + 1));

  return (
    <div className="inline-flex items-center rounded-lg border border-base-content/20 bg-base-100 overflow-hidden">
      <button
        type="button"
        onClick={dec}
        disabled={disabled || value <= min}
        aria-label="Decrease quantity"
        className="w-10 h-10 flex items-center justify-center text-lg font-semibold text-base-content/70 hover:bg-base-200 disabled:text-base-content/20 disabled:cursor-not-allowed transition-colors"
      >
        −
      </button>
      <input
        type="number"
        value={value}
        min={min}
        max={clampedMax}
        disabled={disabled}
        onChange={(e) => {
          const raw = parseInt(e.target.value, 10);
          if (Number.isNaN(raw)) return;
          onChange(Math.max(min, Math.min(clampedMax, raw)));
        }}
        className="w-12 h-10 text-center bg-transparent text-sm font-semibold border-x border-base-content/10 focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
      <button
        type="button"
        onClick={inc}
        disabled={disabled || value >= clampedMax}
        aria-label="Increase quantity"
        className="w-10 h-10 flex items-center justify-center text-lg font-semibold text-base-content/70 hover:bg-base-200 disabled:text-base-content/20 disabled:cursor-not-allowed transition-colors"
      >
        +
      </button>
    </div>
  );
}
