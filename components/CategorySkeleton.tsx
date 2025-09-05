export default function CategorySkeleton() {
  return (
    <div className="glossy-card rounded-lg overflow-hidden">
      <div className="relative h-32 md:h-40">
        <div className="skeleton w-full h-full"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-gray-300/50 to-transparent"></div>
        <div className="absolute inset-0 flex flex-col items-center justify-center p-4">
          <div className="skeleton w-12 h-12 rounded-full mb-3"></div>
          <div className="skeleton w-20 h-5 mb-2 rounded"></div>
          <div className="skeleton w-16 h-4 rounded-full"></div>
        </div>
      </div>
      
      <div className="p-4 md:p-6">
        <div className="skeleton w-full h-4 mb-4 rounded"></div>
        <div className="skeleton w-3/4 h-4 mb-4 rounded"></div>
        
        <div className="mb-4">
          <div className="skeleton w-20 h-4 mb-2 rounded"></div>
          <div className="flex flex-wrap gap-1">
            <div className="skeleton w-16 h-5 rounded"></div>
            <div className="skeleton w-20 h-5 rounded"></div>
            <div className="skeleton w-14 h-5 rounded"></div>
          </div>
        </div>
        
        <div className="skeleton w-32 h-4 rounded"></div>
      </div>
    </div>
  );
}