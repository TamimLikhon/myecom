export default function Loading() {
  return (
    <div className='flex items-center justify-center w-full min-h-[400px] gap-3'>
      <span className='w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin' />
      <p className='text-sm font-medium text-gray-500'>Loading content…</p>
    </div>
  );
}
