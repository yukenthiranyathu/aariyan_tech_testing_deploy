import { Metadata } from 'next';
import Link from 'next/link';
import { Heart, ShoppingCart, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Wishlist - Aariyan Tech | Save Your Favorite Items',
  description: 'Save and manage your favorite electronics and tech products. Easy access to items you love.',
  keywords: 'wishlist, favorite products, save items, electronics wishlist Sri Lanka',
};

// Sample wishlist items
const wishlistItems = [
  {
    id: 1,
    name: 'ASUS ROG Strix Gaming Laptop',
    price: 285000,
    originalPrice: 320000,
    image: 'https://images.pexels.com/photos/2115257/pexels-photo-2115257.jpeg?auto=compress&cs=tinysrgb&w=300',
    inStock: true
  },
  {
    id: 2,
    name: 'Apple MacBook Pro 14"',
    price: 450000,
    image: 'https://images.pexels.com/photos/205421/pexels-photo-205421.jpeg?auto=compress&cs=tinysrgb&w=300',
    inStock: true
  },
  {
    id: 3,
    name: 'Sony WH-1000XM5 Headphones',
    price: 58000,
    originalPrice: 65000,
    image: 'https://images.pexels.com/photos/3394650/pexels-photo-3394650.jpeg?auto=compress&cs=tinysrgb&w=300',
    inStock: false
  }
];

export default function WishlistPage() {
  const formatPrice = (price: number) => {
    return `Rs. ${price.toLocaleString()}`;
  };

  if (wishlistItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-md mx-auto">
            <Heart className="w-24 h-24 text-gray-300 mx-auto mb-6" />
            <h1 className="text-3xl font-bold text-gray-900 mb-4 font-heading">Your Wishlist is Empty</h1>
            <p className="text-gray-600 mb-8">
              Start adding items to your wishlist by clicking the heart icon on products you love.
            </p>
            <Link href="/categories">
              <Button size="lg" className="glossy-button">
                Start Shopping
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2 font-heading">My Wishlist</h1>
          <p className="text-gray-600">{wishlistItems.length} items saved</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {wishlistItems.map((item) => (
            <div key={item.id} className="glossy-card rounded-lg overflow-hidden group">
              <div className="relative">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                />
                
                {/* Remove from wishlist */}
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute top-2 right-2 w-8 h-8 p-0 bg-white/90 hover:bg-white rounded-full"
                >
                  <X className="w-4 h-4 text-gray-600" />
                </Button>

                {/* Stock status */}
                {!item.inStock && (
                  <div className="absolute bottom-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
                    Out of Stock
                  </div>
                )}
              </div>

              <div className="p-4">
                <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2 font-heading">
                  {item.name}
                </h3>

                <div className="flex items-center space-x-2 mb-4">
                  <span className="text-xl font-bold text-blue-600 font-heading">
                    {formatPrice(item.price)}
                  </span>
                  {item.originalPrice && (
                    <span className="text-sm text-gray-500 line-through">
                      {formatPrice(item.originalPrice)}
                    </span>
                  )}
                </div>

                <div className="flex space-x-2">
                  <Button 
                    className="flex-1 glossy-button text-sm"
                    disabled={!item.inStock}
                  >
                    <ShoppingCart className="w-4 h-4 mr-2" />
                    {item.inStock ? 'Add to Cart' : 'Notify Me'}
                  </Button>
                  <Link href={`/products/${item.id}`}>
                    <Button variant="outline" className="px-3 text-sm">
                      View
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Continue Shopping */}
        <div className="text-center mt-12">
          <Link href="/categories">
            <Button size="lg" variant="outline">
              Continue Shopping
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}