"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Timer, Zap, Gift, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getProducts } from "@/lib/api/products/route";
import { useRouter } from "next/navigation";
import { useAppSelector } from "@/store/hooks";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "@/store/store";
import { useToast } from "./toast/ToastProvider";
import { addToCart, updateCartItemQuantity } from "@/store/slices/cartSlice";

// ✅ Swiper imports
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";

export default function SpecialDeals() {
  const [products, setProducts] = useState([]);
  const [timeLeft, setTimeLeft] = useState<{ [key: number]: string }>({});
  const { user } = useAppSelector((state) => state.authSlice);
  const cart = useAppSelector((state) => state.cartSlice.items);
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const toast = useToast();
  const categories = useAppSelector((state) => state.categorySlice.categories);

  const deals = products.filter((product: any) => product.is_special === true);

  const fetchProducts = async () => {
    try {
      const response = await getProducts();
      setProducts(response);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      const newTimeLeft: { [key: number]: string } = {};

      deals.forEach((deal: any) => {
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

      setTimeLeft(newTimeLeft);
    }, 1000);

    return () => clearInterval(timer);
  }, [deals]);

  function slugify(text: string) {
    return text.toLowerCase().replace(/\s+/g, "-").replace(/[^\w-]+/g, "");
  }

  const handleAddToCart = async (product: any) => {
    const isAdded = cart?.find((item: any) => item.id === product.id);
    let qty = isAdded ? isAdded.quantity + 1 : 1;

    // if (timeLeft[product.id] === "Deal Ended") {
    //   toast.error("Deal ended");
    //   return;
    // }

    try {
      if (isAdded) {
        // dispatch(updateCartItemQuantity({ id: product.id, quantity: qty }));
        toast.info("Item already added to cart");
        return
      } else {
        dispatch(addToCart({ id: product.id, quantity: 1 }));
      }
      toast.success("Added to cart!");
    } catch (error) {
      console.error("Error adding product to cart:", error);
      toast.error("Failed to add to cart");
    }
  };

  const formatPrice = (price: number) => {
    return `Rs. ${price.toLocaleString()}`;
  };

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

  return (
    <section className="py-8 bg-[#008cff0d]">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Zap className="w-8 h-8 text-yellow-500" fill="currentColor" />
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3 font-heading">
              Special Deals & Offers
            </h2>
            <Zap className="w-8 h-8 text-yellow-500" fill="currentColor" />
          </div>
          <p className="text-sm sm:text-base text-gray-600 max-w-xl mx-auto">
            Don't miss out on these limited-time offers! Grab the best deals on
            electronics and computing equipment before they expire.
          </p>
        </div>

        {/* ✅ Swiper starts here */}
        <Swiper
          modules={[Autoplay, Pagination, Navigation]}
          spaceBetween={20}
          slidesPerView={1}
          autoplay={{ delay: 4000, disableOnInteraction: false }}
          pagination={{ clickable: true }}
          navigation
          breakpoints={{
            640: { slidesPerView: 2 },
            768: { slidesPerView: 3 },
            1024: { slidesPerView: 4 },
            1280: { slidesPerView: 5 },
          }}
        >
          {deals.map((deal: any) => {
            const productSpecs = getProductSpecs(deal);
            const category = categories.find(
              (cat: any) => cat.id === deal.category
            );

            return (
              <SwiperSlide key={deal.id}>
                <div
                  className="bg-white shadow-md hover:shadow-xl transition-all duration-300 
                             overflow-hidden cursor-pointer flex flex-col justify-between 
                             pb-5 border border-gray-100 hover:-translate-y-1 h-[530px]"
                  onClick={() =>
                    router.push(`/products/${deal.id}-${slugify(deal.name)}`)
                  }
                >
                  <div>
                    <div className="relative">
                      <div className="h-40 sm:h-48 overflow-hidden">
                        <img
                          src={deal.images[0]?.url}
                          alt={deal.name}
                          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                        />
                      </div>

                      {/* Discount Badge */}
                      <div className="absolute top-3 right-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-md shadow-md flex items-center">
                        <Zap size={12} className="mr-1" />
                        {Math.round(
                          ((deal.price - deal.special_price) / deal.price) * 100
                        )}
                        % OFF
                      </div>

                      {/* Category Badge */}
                      {category && (
                        <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm text-blue-700 text-xs font-medium px-2 py-1 rounded">
                          {category.name}
                        </div>
                      )}

                      {/* Timer Badge */}
                      <div className="absolute top-3 left-3 bg-black/80 backdrop-blur-sm text-white px-2 py-1 rounded-lg">
                        <div className="flex items-center space-x-1">
                          <Timer className="w-3 h-3" />
                          <span className="text-xs font-mono">
                            {timeLeft[deal.id]?.split(" ").slice(0, 2).join(" ") ||
                              "Loading..."}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="p-4">
                      <h3 className="text-base font-bold text-gray-900 mb-2 line-clamp-2 font-sans leading-tight h-12">
                        {deal.name}
                      </h3>

                      {productSpecs.length > 0 && (
                        <div className="mb-3">
                          <div className="flex flex-wrap gap-1 mb-1">
                            {productSpecs
                              .slice(0, 2)
                              .map((spec: string, index: number) => (
                                <span
                                  key={index}
                                  className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-md"
                                >
                                  {spec}
                                </span>
                              ))}
                          </div>
                          {productSpecs.length > 2 && (
                            <span className="text-xs text-gray-500">
                              +{productSpecs.length - 2} more features
                            </span>
                          )}
                        </div>
                      )}

                      <div className="flex items-center justify-between mb-3">
                        <div className="flex flex-col">
                          <span className="text-lg font-bold text-blue-700 font-sans">
                            {timeLeft[deal.id] === "Deal Ended" ?formatPrice(deal.price) : formatPrice(deal.special_price)}
                          </span>
                          <span className="text-xs text-gray-500 line-through">
                              {timeLeft[deal.id] !== "Deal Ended" ?formatPrice(deal.price) : formatPrice(deal.special_price)}
                          </span>
                        </div>

                        <div className="flex items-center text-amber-500">
                          <Gift size={14} className="mr-1" />
                          <span className="text-xs font-medium text-gray-700">
                            Limited
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between mb-3">
                        <span
                          className={`text-xs font-semibold px-2 py-1 rounded-full ${
                            deal.availability === "in_stock" && deal.stock_qty > 0
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {deal.availability === "in_stock" && deal.stock_qty > 0
                            ? "In Stock"
                            : "Out of Stock"}
                        </span>
                        {deal.stock_qty > 0 && (
                          <span className="text-xs text-gray-600">
                            {deal.stock_qty} left
                          </span>
                        )}
                      </div>

                      <div className="flex items-center mt-3 bg-amber-50 text-amber-800 text-xs font-medium px-3 py-2 rounded-lg">
                        <Timer size={12} className="mr-1" />
                        <span>Ends in: {timeLeft[deal.id] || "Loading..."}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 px-4">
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
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      <span>Add to Cart</span>
                    </Button>

                    <Link
                      href={`/products/${deal.id}-${slugify(deal.name)}`}
                      className="flex items-center"
                    >
                      <Button
                        variant="outline"
                        className="text-xs px-3"
                        disabled={
                          deal.availability !== "in_stock" || deal.stock_qty <= 0
                        }
                      >
                        View
                      </Button>
                    </Link>
                  </div>
                </div>
              </SwiperSlide>
            );
          })}
        </Swiper>
{/* 
        <div className="text-center mt-12">
          <Button
            onClick={() => router.push("/products?filter=special")}
             className="flex-1 text-xs bg-blue-600 hover:bg-blue-700 text-white"
          >
            View All Special Offers
          </Button>
        </div> */}
      </div>
    </section>
  );
}
