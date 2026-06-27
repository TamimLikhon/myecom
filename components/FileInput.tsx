'use client';

import Image from 'next/image';
import { MdCloudUpload, MdClose } from 'react-icons/md';
import { ChangeEvent, RefObject, useState } from 'react';

interface Props {
  name: string;
  required?: boolean;
  selectedFile: string | null;
  setSelectedFile: (preview: string | null) => void;
  onFileSelect?: (file: File | null) => void;
  fileRef?: RefObject<HTMLInputElement | null>;
  label?: string;
}

export default function FileInput({
  name,
  required = false,
  selectedFile,
  setSelectedFile,
  onFileSelect,
  fileRef,
  label,
}: Props) {
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setError(null);

    if (!file) {
      setSelectedFile(null);
      onFileSelect?.(null);
      return;
    }

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      setSelectedFile(e.target?.result?.toString() ?? null);
    };
    reader.readAsDataURL(file);
    onFileSelect?.(file);
  };

  const clearFile = () => {
    setSelectedFile(null);
    onFileSelect?.(null);
    setError(null);
  };

  return (
    <div className='flex flex-col gap-1.5'>
      {label && (
        <span className='text-sm font-semibold text-gray-700'>
          {label}
          {required && <span className='text-red-500 ml-0.5'>*</span>}
        </span>
      )}

      <label
        htmlFor={name}
        className='relative flex flex-col items-center justify-center w-full min-h-48 border-2 border-dashed border-gray-300 rounded-xl bg-gray-50 hover:bg-gray-100 hover:border-blue-400 cursor-pointer transition-colors overflow-hidden group'
      >
        {selectedFile ? (
          <>
            <Image
              src={selectedFile}
              alt='preview'
              fill
              className='object-contain p-2'
              sizes='(max-width: 768px) 100vw, 50vw'
            />
            <button
              type='button'
              onClick={(e) => {
                e.preventDefault();
                clearFile();
              }}
              className='absolute top-2 right-2 w-7 h-7 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center text-gray-500 hover:text-red-500 hover:border-red-200 transition-colors z-10'
              aria-label='Remove image'
            >
              <MdClose className='w-4 h-4' />
            </button>
          </>
        ) : (
          <div className='flex flex-col items-center justify-center py-8 text-gray-500'>
            <div className='flex items-center justify-center w-12 h-12 rounded-full bg-blue-50 mb-3 group-hover:bg-blue-100 transition-colors'>
              <MdCloudUpload className='w-6 h-6 text-blue-600' />
            </div>
            <p className='text-sm font-semibold text-gray-700'>Click to upload</p>
            <p className='text-xs text-gray-400 mt-1'>PNG, JPG up to 10MB</p>
          </div>
        )}
        <input
          type='file'
          id={name}
          className='sr-only'
          required={required}
          accept='image/png, image/jpeg, image/webp'
          name={name}
          ref={fileRef}
          onChange={handleFileChange}
        />
      </label>

      {error && <p className='text-xs text-red-600'>{error}</p>}
    </div>
  );
}
