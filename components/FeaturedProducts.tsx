"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useAppSelector } from "@/store/hooks";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "@/store/store";
import { useToast } from "./toast/ToastProvider";
import { addToCart, updateCartItemQuantity } from "@/store/slices/cartSlice";
import { getProducts } from "@/lib/api/products/route";

// Swiper imports
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

export default function FeaturedProducts() {
  const [products, setProducts] = useState<any[]>([]);
  const { user } = useAppSelector((state) => state.authSlice);
  const cart = useAppSelector((state) => state.cartSlice.items);
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const toast = useToast();
  const categories = useAppSelector((state) => state.categorySlice.categories);
  const [timeLeft, setTimeLeft] = useState<{ [key: number]: string }>({});

  const featuredProducts = products.filter((product) => product.is_featured);
  const deals = featuredProducts.filter((product) => product.is_special);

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

  const handleAddToCart = async (product: any) => {
    const isAdded = cart?.find((item: any) => item.id === product.id);
    let qty = isAdded ? isAdded.quantity + 1 : 1;

    // if (product.is_special && timeLeft[product.id] === "Deal Ended") {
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
    } catch (error) {
      console.error("Error adding product to cart:", error);
    }
  };

  const formatPrice = (price: number) => {
    return `Rs. ${price.toLocaleString()}`;
  };

  return (
    <section className="py-6 bg-gray-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3 font-heading">
            Featured Products
          </h2>
          <p className="text-sm sm:text-base text-gray-600 max-w-xl mx-auto">
            Explore our curated collection of cutting-edge tech products, backed
            by competitive pricing and authentic warranties.
          </p>
        </div>

        {/* Slider Section */}
        <Swiper
          modules={[Autoplay, Pagination, Navigation]}
          autoplay={{ delay: 3000, disableOnInteraction: false }}
          pagination={{ clickable: true }}
          navigation
          spaceBetween={20}
          loop
          breakpoints={{
            320: { slidesPerView: 2 },
            640: { slidesPerView: 2 },
            768: { slidesPerView: 3 },
            1024: { slidesPerView: 4 },
            1280: { slidesPerView: 6 },
          }}
        >
          {featuredProducts.map((product: any) => {
            const productSpecs = getProductSpecs(product);
            return (
              <SwiperSlide key={product.id}>
                <div
                  className="bg-white shadow-sm hover:shadow-md transition-shadow duration-300 
               overflow-hidden cursor-pointer flex flex-col justify-between 
               pb-4 h-[360px]"
                  onClick={() =>
                    router.push(
                      `/products/${product.id}-${slugify(product.name)}`
                    )
                  }
                >
                  <div>
                    <div className="relative">
                      <img
                        src={product.images[0]?.url}
                        alt={product.name}
                        className="w-full h-28 sm:h-36 object-cover"
                      />
                      {product.special_tags?.length > 0 && (
                        <div className="absolute top-2 left-2 flex flex-wrap gap-1">
                          {product.special_tags.map(
                            (tag: any, index: number) => (
                              <span
                                key={index}
                                className="text-xs font-semibold text-white px-2 py-0.5 rounded-full"
                                style={{ backgroundColor: tag.color }}
                              >
                                {tag.name}
                              </span>
                            )
                          )}
                        </div>
                      )}
                      {(product.is_offer || product.is_special) && (
                        <div className="absolute bottom-2 left-2 bg-red-500 text-white text-xs font-semibold px-2 py-0.5 rounded">
                          {Math.round(
                            ((product.price -
                              (product.is_offer
                                ? product.offer_price
                                : product.special_price)) /
                              product.price) *
                              100
                          )}
                          % OFF
                        </div>
                      )}
                    </div>

                    <div className="p-3 sm:p-4">
                      <div className="text-xs text-blue-600 font-medium mb-1">
                        {
                          categories.find(
                            (cat: any) => cat.id === product.category
                          )?.name
                        }
                      </div>
                      <h3 className="text-sm sm:text-base font-semibold text-gray-900 mb-2 line-clamp-2 font-sans">
                        {product.name}
                      </h3>

                      {productSpecs.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-2">
                          {productSpecs
                            .slice(0, 2)
                            .map((spec: string, index: number) => (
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

                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <span className="text-sm sm:text-base font-bold text-blue-600 font-sans">
                            {product.is_offer
                              ? formatPrice(product.offer_price)
                              : product.is_special &&
                                timeLeft[product.id] !== "Deal Ended"
                              ? formatPrice(product.special_price)
                              : formatPrice(product.price)}
                          </span>
                          {product.is_offer ? (
                            <span className="text-xs text-gray-500 line-through ml-2">
                              {formatPrice(product.price)}
                            </span>
                          ) : null}

                          {product.is_special ? (
                            <span className="text-xs text-gray-500 line-through ml-2">
                              {timeLeft[product.id] !== "Deal Ended"
                                ? formatPrice(product.price)
                                : formatPrice(product.special_price)}
                            </span>
                          ) : null}
                        </div>
                      </div>

                      <div className="flex items-center justify-between mb-3">
                        <span
                          className={`text-xs font-semibold ${
                            product.availability === "in_stock" &&
                            product.stock_qty > 0
                              ? "text-green-600"
                              : "text-red-600"
                          }`}
                        >
                          {product.availability === "in_stock" &&
                          product.stock_qty > 0
                            ? "In Stock"
                            : "Out of Stock"}
                        </span>
                        {product.stock_qty > 0 && (
                          <span className="text-xs text-gray-600">
                            ({product.stock_qty} available)
                          </span>
                        )}
                      </div>

                      {/* {product.is_special && (
                        <div className="text-xs text-gray-600 mb-2">
                          Ends in: {timeLeft[product.id] || "Loading..."}
                        </div>
                      )} */}
                    </div>
                  </div>
                  <div className="flex gap-2 px-4">
                    <Button
                      className="flex-1 text-xs bg-blue-600 hover:bg-blue-700 text-white"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAddToCart(product);
                      }}
                      disabled={
                        product.availability !== "in_stock" ||
                        product.stock_qty <= 0
                      }
                    >
                      <ShoppingCart className="w-4 h-4 mr-1" />
                      <span className="hidden sm:inline">Add to Cart</span>
                      <span className="sm:hidden">Add</span>
                    </Button>
                    <Link
                      href={`/products/${product.id}-${slugify(product.name)}`}
                    >
                      <Button
                        variant="outline"
                        className="text-xs px-3"
                        disabled={
                          product.availability !== "in_stock" ||
                          product.stock_qty <= 0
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
      </div>
    </section>
  );
}
