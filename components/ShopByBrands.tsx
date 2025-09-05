"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingCart, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useAppSelector } from "@/store/hooks";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "@/store/store";
import { useToast } from "./toast/ToastProvider";
import { addToCart, updateCartItemQuantity } from "@/store/slices/cartSlice";
import { getProducts } from "@/lib/api/products/route";
import { getBrands } from "@/lib/api/brands/route";

interface Brand {
  id: string;
  name: string;
  image: string;
  product_count?: number;
}

export default function ShopByBrands() {
  const [products, setProducts] = useState<any[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);
  const [showAllProducts, setShowAllProducts] = useState(false);
  const { user } = useAppSelector((state) => state.authSlice);
  const cart = useAppSelector((state) => state.cartSlice.items);
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const toast = useToast();
  const categories = useAppSelector((state) => state.categorySlice.categories);

  const fetchProducts = async () => {
    try {
      const response = await getProducts();
      setProducts(response);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const fetchBrands = async () => {
    try {
      const response = await getBrands();
      // Add product count to each brand
      const brandsWithCounts = response.map((brand: Brand) => {
        const count = products.filter(
          (product) => product.brand === brand.name
        ).length;
        return { ...brand, product_count: count };
      });
      setBrands(brandsWithCounts);
    } catch (error) {
      console.error("Error fetching brands:", error);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    if (products.length > 0) {
      fetchBrands();
    }
  }, [products]);

  const filteredProducts = selectedBrand
    ? products.filter(
        (product) =>
          product.brand === selectedBrand && product.is_special === false
      )
    : products;

  const displayedProducts = showAllProducts
    ? filteredProducts
    : filteredProducts.slice(0, 20);

  function slugify(text: string) {
    return text
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^\w-]+/g, "");
  }

  const handleAddToCart = async (product: any) => {
    const isAdded = cart?.find((item: any) => item.id === product.id);
    let qty = isAdded ? isAdded.quantity + 1 : 1;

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
    <section className="py-6 bg-gray-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3 font-heading">
            Shop By Brands
          </h2>
          <p className="text-sm sm:text-base text-gray-600 max-w-xl mx-auto">
            Explore products from your favorite brands and discover new ones
            with our curated collection.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Brands Filter Section */}
          <div className="lg:w-1/5">
            <div className="px-6 py-4 sticky top-0 bg-white/95 backdrop-blur-sm border-r border-gray-200">
              {/* Header */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 font-heading mb-2">
                  Filter by Brand
                </h3>
                <p className="text-sm text-gray-600">
                  Select a brand to filter products
                </p>
              </div>

              {/* Filter Options */}
              <div className="space-y-2">
                {/* All Button */}
                <button
                  onClick={() => setSelectedBrand(null)}
                  className={`w-full flex items-center justify-between p-3 rounded-lg text-left transition-all duration-200 border ${
                    selectedBrand === null
                      ? "bg-blue-50 border-blue-200 text-blue-700 shadow-sm"
                      : "bg-white border-gray-200 hover:bg-gray-50 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-400 to-gray-500 flex items-center justify-center mr-3">
                      <svg
                        className="w-4 h-4 text-white"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M4 6h16M4 12h16M4 18h16"
                        />
                      </svg>
                    </div>
                    <span className="font-medium">All Brands</span>
                  </div>
                  {selectedBrand === null && (
                    <div className="w-2 h-2 rounded-full bg-blue-600"></div>
                  )}
                </button>

                {/* Brand Buttons */}
                {brands.map((brand) => (
                  <button
                    key={brand.id}
                    onClick={() => setSelectedBrand(brand.name)}
                    className={`w-full flex items-center justify-between p-3 rounded-lg text-left transition-all duration-200 border group ${
                      selectedBrand === brand.name
                        ? "bg-blue-50 border-blue-200 text-blue-700 shadow-sm"
                        : "bg-white border-gray-200 hover:bg-gray-50 hover:border-gray-300"
                    }`}
                  >
                    <div className="flex items-center flex-1 min-w-0">
                      <div className="flex-shrink-0 w-8 h-8 rounded-lg overflow-hidden bg-white shadow-sm border border-gray-200 mr-3">
                        <img
                          src={brand.image}
                          alt={brand.name}
                          className="w-full h-full object-contain"
                          // onError={(e) => {
                          //   e.target.style.display = 'none';
                          //   e.target.nextSibling.style.display = 'flex';
                          // }}
                        />
                        <div className="w-full h-full bg-gray-100 flex items-center justify-center text-gray-400 text-xs font-medium ">
                          {brand.name.charAt(0).toUpperCase()}
                        </div>
                      </div>
                      <span className="font-medium text-sm truncate pr-2">
                        {brand.name}
                      </span>
                    </div>
                    {selectedBrand === brand.name && (
                      <div className="w-2 h-2 rounded-full bg-blue-600 flex-shrink-0"></div>
                    )}
                  </button>
                ))}
              </div>

              {/* Footer Info */}
              {selectedBrand && (
                <div className="mt-6 pt-4 border-t border-gray-200">
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <span>Filtered by:</span>
                    <button
                      onClick={() => setSelectedBrand(null)}
                      className="text-blue-600 hover:text-blue-700 font-medium hover:underline"
                    >
                      Clear filter
                    </button>
                  </div>
                  <div className="mt-1 text-sm font-medium text-gray-900">
                    {selectedBrand}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Products Grid Section */}
          <div className="lg:w-3/4">
            {selectedBrand && (
              <div className="flex items-center mb-6">
                <h3 className="text-xl font-semibold text-gray-900 mr-4">
                  {brands.find((b) => b.id === selectedBrand)?.name} Products
                </h3>
                <span className="text-sm text-gray-500">
                  ({filteredProducts.length} products)
                </span>
              </div>
            )}

            {filteredProducts.length === 0 ? (
              <div className="bg-white  p-8 text-center">
                <p className="text-gray-500 text-lg">
                  No products found for this brand.
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                  {displayedProducts.map((product: any) => {
                    const productSpecs = getProductSpecs(product);
                    const brand = brands.find((b) => b.id === product.brand);

                    return (
                      <div
                        key={product.id}
                        className="bg-white shadow-sm hover:shadow-md transition-shadow duration-300 
               overflow-hidden cursor-pointer flex flex-col justify-between 
               pb-4 h-[350px]"
                        onClick={() =>
                          router.push(
                            `/products/${product.id}-${slugify(product.name)}`
                          )
                        }
                      >
                        <div>
                          <div className="relative">
                            <div className="h-40 overflow-hidden">
                              <img
                                src={product.images[0]?.url}
                                alt={product.name}
                                className="w-full h-full object-cover"
                              />
                            </div>

                            {brand && (
                              <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm text-blue-700 text-xs font-medium px-2 py-1 rounded">
                                {brand.name}
                              </div>
                            )}

                            {(product.is_offer || product.is_special) && (
                              <div className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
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

                          <div className="p-4">
                            <h3 className="text-sm font-semibold text-gray-900  line-clamp-2">
                              {product.name}
                            </h3>

                            {productSpecs.length > 0 && (
                              <div className="mb-2">
                                <div className="flex flex-wrap gap-1">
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
                                </div>
                              </div>
                            )}

                            <div className="flex items-center justify-between mb-2">
                              <div>
                                <span className="text-base font-bold text-blue-600">
                                  {product.is_offer
                                    ? formatPrice(product.offer_price)
                                    : product.is_special
                                    ? formatPrice(product.special_price)
                                    : formatPrice(product.price)}
                                </span>
                                {(product.is_offer || product.is_special) && (
                                  <span className="text-xs text-gray-500 line-through ml-2">
                                    {formatPrice(product.price)}
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center justify-between">
                              <span
                                className={`text-xs font-semibold px-2 py-1 rounded-full ${
                                  product.availability === "in_stock" &&
                                  product.stock_qty > 0
                                    ? "bg-green-100 text-green-800"
                                    : "bg-red-100 text-red-800"
                                }`}
                              >
                                {product.availability === "in_stock" &&
                                product.stock_qty > 0
                                  ? "In Stock"
                                  : "Out of Stock"}
                              </span>
                            </div>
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
                            <ShoppingCart className="w-3 h-3 mr-1" />
                            Add to Cart
                          </Button>

                          <Link
                            href={`/products/${product.id}-${slugify(
                              product.name
                            )}`}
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
                    );
                  })}
                </div>

                {filteredProducts.length > 20 && (
                  <div className="text-center mt-8">
                    <Button
                      onClick={() => setShowAllProducts(!showAllProducts)}
                      variant="outline"
                      className="flex items-center mx-auto border-blue-600 text-blue-600 hover:bg-blue-50"
                    >
                      {showAllProducts ? (
                        <>
                          <ChevronUp className="w-4 h-4 mr-1" />
                          Show Less
                        </>
                      ) : (
                        <>
                          <ChevronDown className="w-4 h-4 mr-1" />
                          Show More ({filteredProducts.length - 20} more
                          products)
                        </>
                      )}
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
