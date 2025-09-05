"use client";
import { useCallback, useEffect, useState, useRef } from "react";
import Link from "next/link";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getProducts, updateProductStock } from "@/lib/api/products/route";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { useAppSelector } from "@/store/hooks";
import {
  addToCart,
  updateCartItemQuantity,
  removeFromCart as removeFromCartAction,
} from "@/store/slices/cartSlice";
import { setCurrentOrder } from "@/store/slices/orderSlice";
import { useRouter } from "next/navigation";
import AuthPopup from "@/components/AuthPopup";
import { getSiteSettings } from "@/lib/api/site_settings/route";
import DeleteConfirmation from "@/components/DeleteConfirmation";
import { set } from "date-fns";

export default function CartPage() {
  const [products, setProducts] = useState([]);
  const cart = useAppSelector((state: any) => state.cartSlice.items);
  const { user } = useSelector((state: RootState) => state.authSlice);
  const dispatch = useDispatch();
  const router = useRouter();
  const [selectedItems, setSelectedItems] = useState<number[]>([]);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const [settings, setSettings] = useState<any>(null);
  const [item, setItem] = useState<any>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);

  // Memoized fetch function
  const fetchProducts = useCallback(async () => {
    try {
      const productsData = await getProducts();
      setProducts(productsData);
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchSettings = useCallback(async () => {
    try {
      const settingsData = await getSiteSettings();
      setSettings(settingsData);
    } catch (error) {
      console.error("Error fetching settings:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
    fetchSettings();
  }, [fetchProducts, fetchSettings]);

  const cartItems = products.filter((item: any) =>
    cart?.some((pro: any) => pro.id === item.id)
  );

  function slugify(text: string) {
    return text
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^\w-]+/g, "");
  }

  const [timeLeft, setTimeLeft] = useState<{ [key: number]: string }>({});
  const deals = cartItems.filter((product: any) => product.is_special === true);

  // Optimized timer effect
  useEffect(() => {
    if (deals.length === 0) return;

    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    timerRef.current = setInterval(() => {
      const newTimeLeft: { [key: number]: string } = {};

      deals.forEach((deal: any) => {
        if (!deal.special_end_time) return;

        const now = new Date().getTime();
        const endTime = new Date(deal.special_end_time + "Z").getTime();
        const difference = endTime - now;

        if (difference > 0) {
          const days = Math.floor(difference / (1000 * 60 * 60 * 24));
          const hours = Math.floor(
            (difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
          );
          const minutes = Math.floor(
            (difference % (1000 * 60 * 60)) / (1000 * 60)
          );
          const seconds = Math.floor((difference % (1000 * 60)) / 1000);

          newTimeLeft[deal.id] = `${days}d ${hours}h ${minutes}m ${seconds}s`;
        } else {
          newTimeLeft[deal.id] = "Deal Ended";
        }
      });

      setTimeLeft((prev) => {
        // Only update if values actually changed
        const hasChanged = Object.keys(newTimeLeft).some(
          (key: any) => prev[key] !== newTimeLeft[key]
        );
        return hasChanged ? newTimeLeft : prev;
      });
    }, 1000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [deals]); // Only depend on deals

  const toggleSelect = useCallback((id: number) => {
    setSelectedItems((prev) =>
      prev.includes(id) ? prev.filter((itemId) => itemId !== id) : [...prev, id]
    );
  }, []);

  const selectedCartItems = cartItems.filter((item: any) =>
    selectedItems.includes(item.id)
  );

  const formatPrice = useCallback((price: number) => {
    return `Rs. ${price.toLocaleString()}`;
  }, []);

  const subtotal = selectedCartItems.reduce(
    (sum: any, item: any) =>
      sum +
        (item.is_offer
          ? item.offer_price
          : item.is_special && timeLeft[item.id] !== "Deal Ended"
          ? item.special_price
          : item.price) *
          cart.find((pro: any) => pro.id === item.id)?.quantity || 0,
    0
  );

  const shipping =
    subtotal > 15000 ? 0 : subtotal > 0 ? settings.shipping_fee : 0;
  const sub_total = subtotal;
  const total = subtotal + shipping;

  // Memoized cart handlers
  const handleAddToCart = useCallback(
    async (product: any) => {
      if (!user) {
        setShowLoginModal(true);
        return;
      }

      const cartItem = cart.find((item: any) => item.id === product.id);
      const currentQuantity = cartItem ? cartItem.quantity : 0;
      const newQuantity = currentQuantity + 1;

      try {
        await updateProductStock(product.id, product.stock_qty - 1);

        // Update Redux store only, don't refetch products
        dispatch(
          updateCartItemQuantity({ id: product.id, quantity: newQuantity })
        );
      } catch (error) {
        console.error("Error adding product to cart:", error);
      }
    },
    [user, cart, dispatch]
  );

  const handleMinusToCart = useCallback(
    async (product: any) => {
      if (!user) {
        setShowLoginModal(true);
        return;
      }

      const cartItem = cart.find((item: any) => item.id === product.id);
      const currentQuantity = cartItem ? cartItem.quantity : 0;

      if (currentQuantity <= 1) {
        await handleRemoveFromCart(product);
        return;
      }

      const newQuantity = currentQuantity - 1;

      try {
        await updateProductStock(product.id, product.stock_qty + 1);

        dispatch(
          updateCartItemQuantity({ id: product.id, quantity: newQuantity })
        );
      } catch (error) {
        console.error("Error decreasing product quantity:", error);
      }
    },
    [user, cart, dispatch]
  );

  const handleRemoveFromCart = useCallback(
    async (product: any) => {
      if (!user) {
        setShowLoginModal(true);
        return;
      }

      const cartItem = cart.find((item: any) => item.id === product.id);
      const currentQuantity = cartItem ? cartItem.quantity : 0;

      try {
        setIsRemoving(true);
        await updateProductStock(
          product.id,
          product.stock_qty + currentQuantity
        );

        dispatch(removeFromCartAction(product.id));
        setSelectedItems((prev) => prev.filter((id) => id !== product.id));
      } catch (error) {
        console.error("Error removing product from cart:", error);
      } finally {
        setIsRemoving(false);
        setItem(null);
        setIsDeleteModalOpen(false);
      }
    },
    [user, cart, dispatch]
  );

  const handleCheckout = useCallback(() => {
    if (!user) {
      setShowLoginModal(true);
      return;
    }

    if (selectedCartItems.length === 0) return;

    try {
      const order = {
        id: `order_${Date.now()}`,
        created_at: new Date().toISOString(),
        uid: user.id,
        status: [
          {
            value: "Pending",
            date: new Date().toISOString(),
          },
        ],
        total,
        sub_total,
        delivery_fee: shipping,
        ordered_products: selectedCartItems.map((item: any) => ({
          id: item.id,
          name: item.name,
          price: item.is_offer
            ? item.offer_price
            : item.is_special && timeLeft[item.id] !== "Deal Ended"
            ? item.special_price
            : item.price,
          description: item.description,
          quantity: cart.find((pro: any) => pro.id === item.id)?.quantity || 0,
          images: item.images || [],
          category: item.category,
        })),
      };

      dispatch(setCurrentOrder(order));
      localStorage.setItem("cartOrder", "true");
      router.push("/checkout");
    } catch (error) {
      console.error("Error proceeding to checkout:", error);
    }
  }, [user, selectedCartItems, total, shipping, cart, dispatch, router]);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading cart...</p>
        </div>
      </div>
    );
  }

  // Empty cart state
  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-md mx-auto">
            <ShoppingBag className="w-24 h-24 text-gray-300 mx-auto mb-6" />
            <h1 className="text-3xl font-bold text-gray-900 mb-4 font-heading">
              Your Cart is Empty
            </h1>
            <p className="text-gray-600 mb-8">
              Looks like you haven't added any items to your cart yet. Start
              shopping to fill it up!
            </p>
            <Link href="/categories">
              <Button size="lg" className="glossy-button">
                Continue Shopping
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <AuthPopup
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
      />
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2 font-heading">
            Shopping Cart
          </h1>
          <p className="text-gray-600">{cartItems.length} items in your cart</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <div className="glossy-card rounded-lg overflow-hidden">
              {cartItems.map((item: any, index: number) => {
                const cartItem = cart.find((pro: any) => pro.id === item.id);
                const quantity = cartItem ? cartItem.quantity : 0;
                const isOutOfStock =
                  item.availability !== "in_stock" || item.stock_qty === 0;
                const maxQuantityReached = item.stock_qty === 0;

                return (
                  <div
                    key={item.id}
                    className={`p-6 ${
                      index !== cartItems.length - 1
                        ? "border-b border-gray-100"
                        : ""
                    }`}
                  >
                    <div className="flex items-center space-x-4">
                      <input
                        type="checkbox"
                        checked={selectedItems.includes(item.id)}
                        onChange={() => toggleSelect(item.id)}
                        className="w-5 h-5 accent-blue-600"
                      />

                      <img
                        src={item.images[0]?.url || "/api/placeholder/100/100"}
                        alt={item.name}
                        className="w-20 h-20 object-cover rounded-lg cursor-pointer"
                        onClick={() =>
                          router.push(
                            `/products/${item.id}-${slugify(item.name)}`
                          )
                        }
                      />

                      <div className="flex-1">
                        <h3
                          className="text-lg font-bold text-gray-900 mb-1 font-heading cursor-pointer"
                          onClick={() =>
                            router.push(
                              `/products/${item.id}-${slugify(item.name)}`
                            )
                          }
                        >
                          {item.name}
                        </h3>
                        <div className="flex items-center space-x-2 mb-2">
                          <span className="text-xl font-bold text-blue-600 font-heading">
                            {item.is_offer && item.offer_price
                              ? formatPrice(item.offer_price)
                              : item.is_special &&
                                item.special_price &&
                                timeLeft[item.id] !== "Deal Ended"
                              ? formatPrice(item.special_price)
                              : formatPrice(item.price)}
                          </span>
                          {item.is_offer && item.price ? (
                            <div className="text-xl text-gray-500 line-through">
                              {formatPrice(item.price)}
                            </div>
                          ) : null}

                          {item.is_special && item.price ? (
                            <div className="text-xl text-gray-500 line-through">
                              {timeLeft[item.id] !== "Deal Ended"
                                ? formatPrice(item.price)
                                : formatPrice(item.special_price)}
                            </div>
                          ) : null}
                        </div>
                        <div className="text-sm font-medium">
                          <span
                            className={
                              isOutOfStock ? "text-red-600" : "text-green-600"
                            }
                          >
                            {isOutOfStock ? "Out of Stock" : "In Stock"}
                          </span>
                          {item.stock_qty && (
                            <span className="text-gray-600 ml-2">
                              ({item.stock_qty} available)
                            </span>
                          )}
                          {item.is_special && (
                            <div className="text-xs text-gray-500 mt-1">
                              Ends in: {timeLeft[item.id] || "Loading..."}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center space-x-3">
                        <div className="flex items-center border border-gray-300 rounded-lg">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="p-2"
                            disabled={quantity <= 1}
                            onClick={() => handleMinusToCart(item)}
                          >
                            <Minus className="w-4 h-4" />
                          </Button>
                          <span className="px-4 py-2 font-medium">
                            {quantity}
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="p-2"
                            disabled={maxQuantityReached || isOutOfStock}
                            onClick={() => handleAddToCart(item)}
                          >
                            <Plus className="w-4 h-4" />
                          </Button>
                        </div>

                        <Button
                          variant="ghost"
                          size="sm"
                          className="p-2 text-red-600 hover:text-red-700"
                          onClick={() => {
                            setIsDeleteModalOpen(true);
                            setItem(item);
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6">
              <Link href="/categories">
                <Button variant="outline" size="lg">
                  Continue Shopping
                </Button>
              </Link>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="glossy-card rounded-lg p-6 sticky top-8">
              <h3 className="text-xl font-bold text-gray-900 mb-6 font-heading">
                Order Summary
              </h3>

              <div className="space-y-4 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">{formatPrice(subtotal)}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-600">Shipping</span>
                  <span className="font-medium">
                    {shipping === 0 ? "Free" : formatPrice(shipping)}
                  </span>
                </div>

                {shipping === 0 && subtotal > 0 && (
                  <div className="text-sm text-green-600 font-medium">
                    🎉 Free shipping on orders over Rs. 15,000
                  </div>
                )}

                <div className="border-t pt-4">
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span className="text-blue-600 font-heading">
                      {formatPrice(total)}
                    </span>
                  </div>
                </div>
              </div>

              <Button
                size="lg"
                className="w-full glossy-button mb-4"
                disabled={selectedCartItems.length === 0}
                onClick={handleCheckout}
              >
                Proceed to Checkout
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>

              <div className="text-center text-sm text-gray-500">
                Secure checkout with SSL encryption
              </div>
            </div>
          </div>
        </div>
      </div>
      <DeleteConfirmation
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={() => handleRemoveFromCart(item)}
        // itemName={productToDelete}
        isLoading={isRemoving}
        title="Remove Item"
        description="This will permanently remove the product from your cart."
      />
    </div>
  );
}
