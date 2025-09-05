"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShoppingCart,
  ChevronDown,
  ChevronUp,
  Store,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useAppSelector } from "@/store/hooks";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "@/store/store";
import { useToast } from "./toast/ToastProvider";
import { addToCart, updateCartItemQuantity } from "@/store/slices/cartSlice";
import { getProducts } from "@/lib/api/products/route";
import { getVendors } from "@/lib/api/vendors/route";

interface Vendor {
  id: number;
  shop_name: string;
  logo_image: string;
  product_count?: number;
}

export default function ShopByVendor() {
  const [products, setProducts] = useState<any[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [selectedVendor, setSelectedVendor] = useState<number | null>(null);
  const [showAllVendors, setShowAllVendors] = useState(false);
  const [showAllProducts, setShowAllProducts] = useState(false);
  const { user } = useAppSelector((state) => state.authSlice);
  const cart = useAppSelector((state) => state.cartSlice.items);
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const toast = useToast();

  const fetchProducts = async () => {
    try {
      const response = await getProducts();
      setProducts(response);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const fetchVendors = async () => {
    try {
      const response = await getVendors();
      // Add product count to each vendor
      const vendorsWithCounts = response.map((vendor: Vendor) => {
        const count = products.filter(
          (product) => product.vendor === vendor.id
        ).length;
        return { ...vendor, product_count: count };
      });
      setVendors(vendorsWithCounts);
      setSelectedVendor(vendorsWithCounts[0]?.id);
    } catch (error) {
      console.error("Error fetching vendors:", error);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    if (products.length > 0) {
      fetchVendors();
    }
  }, [products]);

  const filteredProducts = selectedVendor
    ? products.filter(
        (product) =>
          product.vendor === selectedVendor && product.is_special === false
      )
    : products.filter((product) => product.is_special === false);

  const displayedVendors = showAllVendors ? vendors : vendors.slice(0, 8);

  const displayedProducts = showAllProducts
    ? filteredProducts
    : filteredProducts.slice(0, 12);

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

  const clearFilters = () => {
    setSelectedVendor(null);
    setShowAllProducts(false);
  };

  return (
    <section className="py-6 bg-gray-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3 font-heading">
            Shop By Store
          </h2>
          <p className="text-sm sm:text-base text-gray-600 max-w-xl mx-auto">
            Discover products from our trusted vendors and marketplaces.
          </p>
        </div>

        {/* Vendors Filter Row */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <Store className="w-5 h-5 mr-2 text-blue-600" />
              Our Shops
            </h3>
            {vendors.length > 8 && (
              <button
                onClick={() => setShowAllVendors(!showAllVendors)}
                className="text-blue-600 hover:text-blue-700 font-medium text-sm flex items-center"
              >
                {showAllVendors ? (
                  <>
                    <ChevronUp className="w-4 h-4 mr-1" />
                    Show Less
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-4 h-4 mr-1" />
                    Show More
                  </>
                )}
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            {/* All Vendors Button */}
            {/* <button
              onClick={clearFilters}
              className={`flex items-center px-4 py-2 rounded-full border transition-all duration-200 ${
                selectedVendor === null
                  ? "bg-blue-50 border-blue-200 text-blue-700 shadow-sm"
                  : "bg-white border-gray-200 hover:bg-gray-50 hover:border-gray-300"
              }`}
            >
              <span className="font-medium text-sm">All Vendors</span>
            </button> */}

            {/* Vendor Buttons */}
            {displayedVendors.map((vendor) => (
              <button
                key={vendor.id}
                onClick={() => {
                  setSelectedVendor(vendor.id);
                  setShowAllProducts(false);
                }}
                className={`flex items-center px-4 py-2 rounded-full border transition-all duration-200 ${
                  selectedVendor === vendor.id
                    ? "bg-blue-50 border-blue-200 text-blue-700 shadow-sm"
                    : "bg-white border-gray-200 hover:bg-gray-50 hover:border-gray-300"
                }`}
              >
                <div className="w-6 h-6 mr-2 rounded-full overflow-hidden bg-white shadow-sm border border-gray-200 flex items-center justify-center">
                  {vendor.logo_image ? (
                    <img
                      src={vendor.logo_image}
                      alt={vendor.shop_name}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <div className="w-full h-full bg-blue-100 flex items-center justify-center text-blue-600 text-xs font-bold">
                      {vendor.shop_name.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <span className="font-medium text-sm">{vendor.shop_name}</span>
                <span className="ml-2 text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                  {vendor.product_count || 0}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Products Grid Section */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          {/* Filter Header */}
          {selectedVendor && (
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center">
                <div className="w-10 h-10 mr-3 rounded-full overflow-hidden bg-white shadow-sm border border-gray-200 flex items-center justify-center">
                  {vendors.find((v) => v.id === selectedVendor)?.logo_image ? (
                    <img
                      src={
                        vendors.find((v) => v.id === selectedVendor)?.logo_image
                      }
                      alt={
                        vendors.find((v) => v.id === selectedVendor)?.shop_name
                      }
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <div className="w-full h-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                      {vendors
                        .find((v) => v.id === selectedVendor)
                        ?.shop_name?.charAt(0)
                        .toUpperCase()}
                    </div>
                  )}
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">
                    {vendors.find((v) => v.id === selectedVendor)?.shop_name}{" "}
                    Products
                  </h3>
                  <span className="text-sm text-gray-500">
                    ({filteredProducts.length} products)
                  </span>
                </div>
              </div>

              <Button
                variant="outline"
                size="sm"
                className="flex items-center"
                onClick={() => {
                  // Navigate to marketplace or store page
                  router.push(`/marketplace/${selectedVendor}`);
                }}
              >
                Visit Store
                <ExternalLink className="w-4 h-4 ml-1" />
              </Button>
            </div>
          )}

          {filteredProducts.length === 0 ? (
            <div className="text-center py-8">
              <Store className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">
                {selectedVendor
                  ? "No products found for this vendor."
                  : "No products available."}
              </p>
              {selectedVendor && (
                <button
                  onClick={clearFilters}
                  className="mt-4 text-blue-600 hover:text-blue-700 font-medium"
                >
                  View all products
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {displayedProducts.map((product: any) => {
                  const productSpecs = getProductSpecs(product);
                  const vendor = vendors.find((v) => v.id === product.vendor);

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

                          {vendor && (
                            <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm text-blue-700 text-xs font-medium px-2 py-1 rounded">
                              {vendor.shop_name}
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
                          <h3 className="text-sm font-semibold text-gray-900 line-clamp-2">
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

              {filteredProducts.length > 12 && (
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
                        Show More ({filteredProducts.length - 12} more products)
                      </>
                    )}
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
