"use client";

import Link from "next/link";
import { Timer, Gift, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppSelector } from "@/store/hooks";
import { useDispatch } from "react-redux";
import { addToCart, updateCartItemQuantity } from "@/store/slices/cartSlice";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/toast/ToastProvider";

interface Deal {
  id: number;
  name: string;
  description: string;
  price: number;
  offer_price?: number;
  special_price?: number;
  is_offer: boolean;
  is_special: boolean;
  special_end_time: string;
  special_tags?: { name: string; color: string }[];
  images: { url: string }[];
  stock_qty: number;
  availability: string;
  category?: number;
}

interface DealCardProps {
  deal: Deal;
  timeLeft: string;
  setCardTriggered: (value: number) => void;
  categories?: any[];
}

export default function DealCard({
  deal,
  timeLeft,
  setCardTriggered,
  categories = [],
}: DealCardProps) {
  const cart = useAppSelector((state) => state.cartSlice.items);
  const dispatch = useDispatch();
  const toast = useToast();
  const router = useRouter();

  const formatPrice = (price: number) => {
    return `Rs. ${price.toLocaleString()}`;
  };

  function slugify(text: string) {
    return text
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^\w-]+/g, "");
  }

  const getProductSpecs = (product: any) => {
    const specs = [];

    if (product.processor) specs.push(product.processor);
    if (product.ram) specs.push(product.ram);
    if (product.storage) specs.push(product.storage);
    if (product.display_size) specs.push(product.display_size);
    if (product.display_type) specs.push(product.display_type);
    if (product.gpu) specs.push(product.gpu);
    if (product.operating_system) specs.push(product.operating_system);
    if (product.battery_capacity) specs.push(product.battery_capacity);
    if (product.camera_specs) specs.push(product.camera_specs);

    if (specs.length === 0 && product.specs) {
      try {
        const parsedSpecs =
          typeof product.specs === "string"
            ? JSON.parse(product.specs)
            : product.specs;

        if (Array.isArray(parsedSpecs)) {
          return parsedSpecs;
        }
      } catch (e) {
        console.error("Error parsing specs:", e);
      }
    }

    return specs;
  };

  const productSpecs = getProductSpecs(deal);

  const getDiscountPercentage = () => {
    if (deal.is_offer && deal.offer_price) {
      return Math.round(((deal.price - deal.offer_price) / deal.price) * 100);
    } else if (deal.is_special && deal.special_price) {
      return Math.round(((deal.price - deal.special_price) / deal.price) * 100);
    }
    return 0;
  };

  const getCurrentPrice = () => {
    if (deal.is_offer && deal.offer_price) {
      return deal.offer_price;
    } else if (
      deal.is_special &&
      deal.special_price &&
      timeLeft !== "Deal Ended"
    ) {
      return deal.special_price;
    }
    return deal.price;
  };

  const handleAddToCart = async (product: any) => {
    const isAdded = cart?.find((item: any) => item.id === product.id);
    let qty = 0;
    if (isAdded) {
      qty = isAdded.quantity + 1;
    }

    // if (deal.is_special && timeLeft === "Deal Ended") {
    //   toast.error("Deal ended");
    //   return;
    // }

    try {
      if (isAdded) {
        // dispatch(updateCartItemQuantity({ id: product.id, quantity: qty }));
        toast.info("Item already added to cart");
        return
      } else {
        dispatch(
          addToCart({
            id: product.id,
            quantity: 1,
          })
        );
      }
      toast.success("Product added to cart");
      setCardTriggered(1);
    } catch (error) {
      console.error("Error adding product to cart:", error);
      toast.error("Failed to add product to cart");
    }
  };

  return (
    <div
      className="bg-white shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden cursor-pointer flex flex-col justify-between pb-4"
      onClick={() => router.push(`/products/${deal.id}-${slugify(deal.name)}`)}
    >
      <div>
        <div className="relative">
          <img
            src={deal.images[0]?.url}
            alt={deal.name}
            className="w-full h-40 sm:h-48 object-cover"
          />

          {/* Special Tags */}
          {deal.special_tags && deal.special_tags.length > 0 && (
            <div className="absolute top-2 left-2 flex flex-wrap gap-1">
              {deal.special_tags.map((tag, index) => (
                <span
                  key={index}
                  className="text-xs font-semibold text-white px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: tag.color }}
                >
                  {tag.name}
                </span>
              ))}
            </div>
          )}

          {/* Discount Badge */}
          {(deal.is_offer || deal.is_special) && (
            <div className="absolute bottom-2 left-2 bg-red-500 text-white text-xs font-semibold px-2 py-0.5 rounded">
              {getDiscountPercentage()}% OFF
            </div>
          )}

          {/* Timer for special deals */}
          {deal.is_special && (
            <div className="absolute top-2 right-2 bg-black/80 text-white text-xs px-2 py-1 rounded flex items-center">
              <Timer className="w-3 h-3 mr-1" />
              <span className="font-mono">
                {timeLeft.split(" ").slice(0, 2).join(" ")}
              </span>
            </div>
          )}
        </div>

        <div className="p-3 sm:p-4">
          {/* Category */}
          {deal.category && categories.length > 0 && (
            <div className="text-xs text-blue-600 font-medium mb-1">
              {categories.find((cat: any) => cat.id === deal.category)?.name}
            </div>
          )}

          <h3 className="text-sm sm:text-base font-semibold text-gray-900 mb-2 line-clamp-2 font-sans">
            {deal.name}
          </h3>

          {productSpecs.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-2">
              {productSpecs.slice(0, 2).map((spec: string, index: number) => (
                <span
                  key={index}
                  className="text-xs bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded"
                >
                  {spec}
                </span>
              ))}
              {productSpecs.length > 2 && (
                <span className="text-xs text-gray-500">
                  +{productSpecs.length - 2} more
                </span>
              )}
            </div>
          )}

          <p className="text-xs text-gray-600 mb-3 line-clamp-2">
            {deal.description}
          </p>

          <div className="flex items-center justify-between mb-3">
            <div>
              <span className="text-sm sm:text-base font-bold text-blue-600 font-sans">
                {formatPrice(getCurrentPrice())}
              </span>

              {deal.is_offer ? (
                <span className="text-xs text-gray-500 line-through ml-2">
                  {formatPrice(deal.price)}
                </span>
              ) : null}

              {deal.is_special ? (
                <span className="text-xs text-gray-500 line-through ml-2">
                  {timeLeft !== "Deal Ended"
                    ? formatPrice(deal.price)
                    : formatPrice(deal.special_price || 0)}
                </span>
              ) : null}
            </div>

            {deal.is_special && (
              <div className="flex items-center text-orange-600 text-xs">
                <Gift className="w-3 h-3 mr-1" />
                <span>Limited Time</span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between mb-3">
            <span
              className={`text-xs font-semibold ${
                deal.availability === "in_stock" && deal.stock_qty > 0
                  ? "text-green-600"
                  : "text-red-600"
              }`}
            >
              {deal.availability === "in_stock" && deal.stock_qty > 0
                ? "In Stock"
                : "Out of Stock"}
            </span>
            {deal.stock_qty > 0 && (
              <span className="text-xs text-gray-600">
                ({deal.stock_qty} available)
              </span>
            )}
          </div>

          {deal.is_special && (
            <div className="text-xs text-gray-600 mb-2">
              Ends in: {timeLeft || "Loading..."}
            </div>
          )}
        </div>
      </div>

      <div className="flex gap-2 px-3 sm:px-4">
        <Button
          className="flex-1 text-xs bg-blue-600 hover:bg-blue-700 text-white"
          onClick={(e) => {
            e.stopPropagation();
            handleAddToCart(deal);
          }}
          disabled={
            deal.availability !== "in_stock" ||
            deal.stock_qty <= 0 
          }
        >
          <ShoppingCart className="w-4 h-4 mr-1" />
          <span className="hidden sm:inline">Add to Cart</span>
          <span className="sm:hidden">Add</span>
        </Button>
        <Button
          variant="outline"
          className="text-xs px-3"
          onClick={(e) => {
            e.stopPropagation();
            router.push(`/products/${deal.id}-${slugify(deal.name)}`);
          }}
          disabled={deal.availability !== "in_stock" || deal.stock_qty <= 0}
        >
          View
        </Button>
      </div>
    </div>
  );
}
