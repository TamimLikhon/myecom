import { FaArrowLeft, FaBox, FaTimes, FaSpinner } from 'react-icons/fa';

interface PageHeaderProps {
  productName: string;
  saving: boolean;
  onBack: () => void;
  onSave: () => void;
}

export default function PageHeader({ productName, saving, onBack, onSave }: PageHeaderProps) {
  return (
    <div className='flex items-center justify-between pb-6 border-b border-gray-100'>
      <div className='flex items-center gap-3'>
        <button type='button' aria-label='Back' onClick={onBack}
          className='w-9 h-9 flex items-center justify-center rounded-xl bg-white border border-gray-200 hover:bg-gray-50 transition-colors'>
          <FaArrowLeft className='w-4 h-4 text-gray-600' />
        </button>
        <div className='flex items-center justify-center w-10 h-10 rounded-xl bg-blue-50'>
          <FaBox className='w-5 h-5 text-blue-600' />
        </div>
        <div>
          <h1 className='text-2xl font-bold text-gray-900 leading-tight'>Edit Product</h1>
          <p className='text-sm text-gray-500'>{productName}</p>
        </div>
      </div>

      <div className='flex gap-2'>
        <button type='button' onClick={onBack} disabled={saving}
          className='flex items-center gap-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors'>
          <FaTimes className='w-3.5 h-3.5' /> Cancel
        </button>
        <button type='button' onClick={onSave} disabled={saving}
          className='flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors shadow-sm'>
          {saving && <FaSpinner className='w-3.5 h-3.5 animate-spin' />}
          {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}