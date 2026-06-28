'use client';

interface VariantPillProps {
  label: string;
  colorSwatch?: string;
  isSelected: boolean;
  isAvailable: boolean;
  onClick: () => void;
}

export default function VariantPill({
  label,
  colorSwatch,
  isSelected,
  isAvailable,
  onClick,
}: VariantPillProps) {
  const baseClasses =
    'min-w-14 min-h-9 px-4 py-2 rounded-lg text-sm font-medium border transition-all duration-150 inline-flex items-center gap-2 select-none';

  let stateClasses: string;
  if (isSelected) {
    stateClasses = isAvailable
      ? 'bg-primary text-primary-content border-primary ring-2 ring-primary/30 shadow-sm'
      : 'bg-primary/10 text-primary border-primary/60 ring-2 ring-primary/20 line-through';
  } else if (!isAvailable) {
    stateClasses =
      'bg-base-200/40 text-base-content/30 border-base-content/10 cursor-pointer line-through hover:border-base-content/30';
  } else {
    stateClasses =
      'bg-base-100 text-base-content border-base-content/20 hover:border-primary/60 hover:bg-base-200/50';
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isSelected}
      className={`${baseClasses} ${stateClasses}`}
    >
      {colorSwatch && (
        <span
          className="inline-block w-2.5 h-2.5 rounded-full border border-base-content/20 flex-shrink-0"
          style={{ backgroundColor: colorSwatch }}
          aria-hidden="true"
        />
      )}
      <span>{label}</span>
    </button>
  );
}
