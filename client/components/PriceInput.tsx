import { inputCls } from '@/app/types/_styles';

interface PriceInputProps {
  label: string;
  value: number | undefined;
  onChange: (v: number | undefined) => void;
}

export default function PriceInput({ label, value, onChange }: PriceInputProps) {
  return (
    <label className='flex flex-col gap-1.5'>
      <span className='text-sm font-semibold text-gray-700'>{label}</span>
      <div className='relative'>
        <span className='absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm'>$</span>
        <input
          type='number' step='0.01' min='0'
          className={`${inputCls} pl-8`}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value ? Number(e.target.value) : undefined)}
        />
      </div>
    </label>
  );
}