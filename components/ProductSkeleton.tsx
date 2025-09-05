export default function ProductSkeleton() {
  return (
    <div className="glossy-card rounded-lg overflow-hidden">
      <div className="relative">
        <div className="skeleton w-full h-40 md:h-48"></div>
        <div className="absolute top-3 left-3 skeleton w-16 h-6 rounded-full"></div>
      </div>
      
      <div className="p-3 md:p-4">
        <div className="skeleton w-20 h-4 mb-2 rounded"></div>
        <div className="skeleton w-full h-5 mb-2 rounded"></div>
        <div className="skeleton w-3/4 h-5 mb-3 rounded"></div>
        
        <div className="flex gap-1 mb-3">
          <div className="skeleton w-12 h-5 rounded"></div>
          <div className="skeleton w-16 h-5 rounded"></div>
        </div>
        
        <div className="flex items-center mb-3">
          <div className="skeleton w-20 h-4 rounded"></div>
          <div className="skeleton w-12 h-4 ml-2 rounded"></div>
        </div>
        
        <div className="flex items-center justify-between mb-4">
          <div className="skeleton w-24 h-6 rounded"></div>
        </div>
        
        <div className="flex space-x-2">
          <div className="skeleton flex-1 h-9 rounded"></div>
          <div className="skeleton w-16 h-9 rounded"></div>
        </div>
      </div>
    </div>
  );
}