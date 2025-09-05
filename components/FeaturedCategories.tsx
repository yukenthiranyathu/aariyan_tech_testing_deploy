"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingCart, ChevronDown, ChevronUp, FolderOpen, FolderTree } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useAppSelector } from "@/store/hooks";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "@/store/store";
import { useToast } from "./toast/ToastProvider";
import { addToCart, updateCartItemQuantity } from "@/store/slices/cartSlice";
import { getProducts } from "@/lib/api/products/route";
import { getcategories } from "@/lib/api/categories/route";

interface Category {
  id: string;
  name: string;
  image: string;
  subcategories?: Subcategory[];
  // product_count?: number;
}

interface Subcategory {
  id: string;
  name: string;
  // product_count?: number;
}

export default function ShopByCategory() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null);
  const [showAllCategories, setShowAllCategories] = useState(false);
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

  const fetchCategories = async () => {
    try {
      const response = await getcategories();
      // Add product count to each category and subcategory
      const categoriesWithCounts = response.map((category: Category) => {
        const categoryProducts = products.filter(
          (product) => product.category === category.id
        ).length;
        
        // Add subcategory counts if they exist
        const subcategoriesWithCounts = category.subcategories?.map((subcategory: Subcategory) => {
          const subcategoryProducts = products.filter(
            (product) => product.subcategory === subcategory.name
          ).length;
          return { ...subcategory, product_count: subcategoryProducts };
        });
        
        return { 
          ...category, 
          product_count: categoryProducts,
          subcategories: subcategoriesWithCounts || []
        };
      });
      
      setCategories(categoriesWithCounts);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    if (products.length > 0) {
      fetchCategories();
    }
  }, [products]);

  const filteredProducts = selectedCategory
    ? selectedSubcategory
      ? products.filter(
          (product) => 
            product.category === selectedCategory && 
            product.subcategory === selectedSubcategory &&
            product.is_special === false
        )
      : products.filter(
          (product) => 
            product.category === selectedCategory &&
            product.is_special === false
        )
    : products.filter(product => product.is_special === false);

  const displayedCategories = showAllCategories
    ? categories
    : categories.slice(0, 8);

  // Get all subcategories from all categories (max 4)
  const allSubcategories = categories
    .flatMap(category => category.subcategories || [])
    .filter((subcategory, index, self) => 
      self.findIndex(s => s.name === subcategory.name) === index
    )
    .slice(0, 6);

const selectedSubCategories=selectedCategory?categories.find(category => category.id === selectedCategory)?.subcategories:allSubcategories

    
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
    setSelectedCategory(null);
    setSelectedSubcategory(null);
  };

  return (
    <section className="py-6 bg-gray-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3 font-heading">
            Shop By Category
          </h2>
          <p className="text-sm sm:text-base text-gray-600 max-w-xl mx-auto">
            Browse our extensive collection of products organized by categories and subcategories.
          </p>
        </div>

      
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Categories Filter Section - Now as columns */}
          
          <div className="w-full lg:w-1/4">


            <div className="bg-white p-6 rounded-lg shadow-sm">
              {/* Header */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 font-heading mb-2 flex items-center">
                  <FolderTree className="w-5 h-5 mr-2 text-blue-600" />
                  Categories
                </h3>
                <p className="text-sm text-gray-600">
                  Select a category to filter products
                </p>
              </div>

              {/* Filter Options */}
              <div className="grid grid-cols-2 gap-3">
                {/* All Categories Button */}
                <button
                  onClick={clearFilters}
                  className={`col-span-2 flex items-center justify-between p-3 rounded-lg text-left transition-all duration-200 border ${
                    selectedCategory === null && selectedSubcategory === null
                      ? "bg-blue-50 border-blue-200 text-blue-700 shadow-sm"
                      : "bg-white border-gray-200 hover:bg-gray-50 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center mr-3">
                      <FolderOpen className="w-4 h-4 text-white" />
                    </div>
                    <span className="font-medium">All Categories</span>
                  </div>
                  {selectedCategory === null && selectedSubcategory === null && (
                    <div className="w-2 h-2 rounded-full bg-blue-600"></div>
                  )}
                </button>

                {/* Category Buttons */}
                {displayedCategories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => {
                      setSelectedCategory(category.id);
                      setSelectedSubcategory(null);
                    }}
                    className={`flex flex-col items-center p-3 rounded-lg border text-center transition-all duration-200 ${
                      selectedCategory === category.id && !selectedSubcategory
                        ? "bg-blue-50 border-blue-200 text-blue-700 shadow-sm"
                        : "bg-white border-gray-200 hover:bg-gray-50 hover:border-gray-300"
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center mb-2">
                      <span className="text-white font-bold text-sm">
                        {category.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <span className="font-medium text-sm mb-1 truncate w-full">
                      {category.name}
                    </span>
                    {/* <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                      {category.product_count || 0}
                    </span> */}
                  </button>
                ))}
              </div>

              {/* Show More Categories Button */}
              {categories.length > 8 && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <button
                    onClick={() => setShowAllCategories(!showAllCategories)}
                    className="w-full flex items-center justify-center text-blue-600 hover:text-blue-700 font-medium text-sm"
                  >
                    {showAllCategories ? (
                      <>
                        <ChevronUp className="w-4 h-4 mr-1" />
                        Show Less Categories
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-4 h-4 mr-1" />
                        Show More Categories ({categories.length - 8} more)
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* Active Filters */}
              {(selectedCategory || selectedSubcategory) && (
                <div className="mt-6 pt-4 border-t border-gray-200">
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <span>Filtered by:</span>
                    <button
                      onClick={clearFilters}
                      className="text-blue-600 hover:text-blue-700 font-medium hover:underline"
                    >
                      Clear all
                    </button>
                  </div>
                  <div className="mt-2 space-y-1">
                    {selectedCategory && (
                      <div className="text-sm font-medium text-gray-900 flex items-center">
                        <FolderOpen className="w-4 h-4 mr-1 text-blue-600" />
                        {categories.find(c => c.id === selectedCategory)?.name}
                      </div>
                    )}
                    {selectedSubcategory && selectedCategory && (
                      <div className="text-sm font-medium text-gray-900 ml-4 flex items-center">
                        <FolderTree className="w-3 h-3 mr-1 text-blue-500" />
                        {
                          categories
                            .find(c => c.id === selectedCategory)
                            ?.subcategories?.find(s => s.name === selectedSubcategory)?.name
                        }
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Products Grid Section */}
          <div className="w-full lg:w-3/4">
            {/* Subcategories Row */}
        {selectedSubCategories&&selectedSubCategories.length > 0 && (
          <div className="mb-8">
            {/* <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <FolderTree className="w-5 h-5 mr-2 text-blue-600" />
              Popular Subcategories
            </h3> */}
            <div className="flex flex-wrap gap-4">
              {selectedSubCategories.map((subcategory,index) => (
                <button
                  key={index}
                  onClick={() => {
                    // Find the parent category for this subcategory
                    const parentCategory = categories.find(cat => 
                      cat.subcategories?.some(sub => sub.name === subcategory.name)
                    );
                    
                    if (parentCategory) {
                      setSelectedCategory(parentCategory.id);
                      setSelectedSubcategory(subcategory.name);
                    }
                  }}
                  className={`p-4 rounded-lg border text-left transition-all duration-200 ${
                    selectedSubcategory === subcategory.name
                      ? "bg-blue-50 border-blue-200 text-blue-700 shadow-sm"
                      : "bg-white border-gray-200 hover:bg-gray-50 hover:border-gray-300"
                  }`}
                >
                  <div className="font-medium text-sm mb-1">{subcategory.name}</div>
                  {/* <div className="text-xs text-gray-500">
                    {subcategory.product_count || 0} products
                  </div> */}
                </button>
              ))}
            </div>
          </div>
        )}

            {/* Filter Header */}
            {(selectedCategory || selectedSubcategory) && (
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">
                    {selectedSubcategory 
                      ? `${categories.find(c => c.id === selectedCategory)?.name} - ${
                          categories.find(c => c.id === selectedCategory)
                            ?.subcategories?.find(s => s.id === selectedSubcategory)?.name
                        }`
                      : selectedCategory
                      ? `${categories.find(c => c.id === selectedCategory)?.name} Products`
                      : "All Products"}
                  </h3>
                  <span className="text-sm text-gray-500">
                    ({filteredProducts.length} products)
                  </span>
                </div>
              </div>
            )}

            {filteredProducts.length === 0 ? (
              <div className="bg-white p-8 text-center rounded-lg">
                <FolderOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">
                  No products found for this category.
                </p>
                <button
                  onClick={clearFilters}
                  className="mt-4 text-blue-600 hover:text-blue-700 font-medium"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {filteredProducts.map((product: any) => {
                    const productSpecs = getProductSpecs(product);
                    const category = categories.find((c) => c.id === product.category);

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

                            {category && (
                              <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm text-blue-700 text-xs font-medium px-2 py-1 rounded">
                                {category.name}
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
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}