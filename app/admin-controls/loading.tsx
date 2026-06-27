export default function Loading() {
  return (
    <div className="flex items-center justify-center w-full h-full min-h-[400px]">
      <div className="flex flex-col items-center gap-4">
        <span className="loading loading-spinner loading-lg text-blue-600"></span>
        <p className="text-gray-500 font-medium animate-pulse">Loading content...</p>
      </div>
    </div>
  );
}
