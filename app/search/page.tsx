"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  Filter,
  ShoppingCart,
  ArrowLeft,
  X,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import ProductSkeleton from "@/components/ProductSkeleton";
import { getBrands } from "@/lib/api/brands/route";
import { getcategories } from "@/lib/api/categories/route";
import { getProducts } from "@/lib/api/products/route";
import { useAppSelector } from "@/store/hooks";
import { useDispatch } from "react-redux";
import { addToCart, updateCartItemQuantity } from "@/store/slices/cartSlice";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/toast/ToastProvider";

function SearchResults({
  searchParams,
  categories,
  brands,
}: {
  searchParams: { q?: string };
  categories: any;
  brands: any;
}) {
  const query = searchParams.q || "";
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedPrices, setSelectedPrices] = useState<string[]>([]);
  const [selectedConditions, setSelectedConditions] = useState<string[]>([]);
  const [sortOption, setSortOption] = useState("relevance");
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const cart = useAppSelector((state) => state.cartSlice.items);
  const dispatch = useDispatch();
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState(products);
  const toast = useToast();

  const formatPrice = (price: number) => {
    return `Rs. ${price.toLocaleString()}`;
  };

  function slugify(text: string) {
    return text
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^\w-]+/g, "");
  }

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

  const [timeLeft, setTimeLeft] = useState<{ [key: number]: string }>({});
  const deals = filteredProducts.filter(
    (product: any) => product.is_special === true
  );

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

  // ✅ Apply filters whenever selection changes
  useEffect(() => {
    let updated = [...products];

    // Category filter
    if (selectedCategories.length > 0) {
      updated = updated.filter((p: any) =>
        selectedCategories.includes(p.category)
      );
    }

    // Brand filter
    if (selectedBrands.length > 0) {
      updated = updated.filter((p: any) => selectedBrands.includes(p.brand));
    }

    // Price filter
    if (selectedPrices.length > 0) {
      updated = updated.filter((p: any) => {
        if (selectedPrices.includes("under50") && p.price < 50000) return true;
        if (
          selectedPrices.includes("50to200") &&
          p.price >= 50000 &&
          p.price <= 200000
        )
          return true;
        if (selectedPrices.includes("above200") && p.price > 200000)
          return true;
        return false;
      });
    }

    // Condition filter
    if (selectedConditions.length > 0) {
      updated = updated.filter((p: any) => {
        return selectedConditions.includes(p.condition.toLowerCase());
      });
    }

    // Search filter - FIXED THE ERROR HERE
    if (query) {
      const searchTerm = query.toLowerCase();
      updated = updated.filter((p: any) => {
        // Get category name from categories array
        const categoryName =
          categories
            .find((cat: any) => cat.id === p.category)
            ?.name?.toLowerCase() || "";

        return (
          p.name.toLowerCase().includes(searchTerm) ||
          categoryName.includes(searchTerm) ||
          (p.brand && p.brand.toLowerCase().includes(searchTerm)) ||
          (p.sub_category && p.sub_category.toLowerCase().includes(searchTerm))
        );
      });
    }

    // Sorting
    if (sortOption === "low-high") {
      updated.sort((a: any, b: any) => a.price - b.price);
    } else if (sortOption === "high-low") {
      updated.sort((a: any, b: any) => b.price - a.price);
    } else if (sortOption === "newest") {
      updated.sort(
        (a: any, b: any) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    }

    setFilteredProducts(updated);
  }, [
    selectedCategories,
    selectedBrands,
    selectedPrices,
    selectedConditions,
    sortOption,
    products,
    query,
    categories, // Added categories to dependency array
  ]);

  // ✅ Toggle checkboxes
  const toggleSelection = (
    id: string,
    selected: string[],
    setSelected: any
  ) => {
    if (selected.includes(id)) {
      setSelected(selected.filter((x) => x !== id));
    } else {
      setSelected([...selected, id]);
    }
  };

  const clearAllFilters = () => {
    setSelectedCategories([]);
    setSelectedBrands([]);
    setSelectedPrices([]);
    setSelectedConditions([]);
    setSortOption("relevance");
  };

  const areFiltersActive =
    selectedCategories.length > 0 ||
    selectedBrands.length > 0 ||
    selectedPrices.length > 0 ||
    selectedConditions.length > 0;

  const handleAddToCart = async (product: any) => {
    const isAdded = cart?.find((item: any) => item.id === product.id);
    let qty = 0;
    if (isAdded) {
      qty = isAdded.quantity + 1;
    }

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
        dispatch(
          addToCart({
            id: product.id,
            quantity: 1,
          })
        );
      }
      toast.success("Product added to cart");
    } catch (error) {
      console.error("Error adding product to cart:", error);
      toast.error("Failed to add product to cart");
    }
  };

  const FilterSection = ({
    title,
    children,
  }: {
    title: string;
    children: React.ReactNode;
  }) => (
    <div className="mb-6">
      <h4 className="font-semibold text-gray-900 mb-3">{title}</h4>
      {children}
    </div>
  );

  const FilterCheckbox = ({
    id,
    label,
    selected,
    setSelected,
  }: {
    id: string;
    label: string;
    selected: string[];
    setSelected: (value: string[]) => void;
  }) => (
    <label className="flex items-center mb-2">
      <input
        type="checkbox"
        className="rounded border-gray-300 text-blue-600 mr-2"
        checked={selected.includes(id)}
        onChange={() => toggleSelection(id, selected, setSelected)}
      />
      <span className="text-gray-700 text-sm">{label}</span>
    </label>
  );

  const FiltersSidebar = () => (
    <div className="glossy-card p-4 sm:p-6 rounded-xl">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-bold text-gray-900 flex items-center font-heading">
          <Filter className="w-5 h-5 mr-2" />
          Filters
        </h3>
        <button
          onClick={clearAllFilters}
          className="text-sm text-blue-600 hover:text-blue-800"
        >
          Clear all
        </button>
      </div>

      <FilterSection title="Categories">
        <div className="space-y-1 max-h-40 overflow-y-auto">
          {categories.map((category: any) => (
            <FilterCheckbox
              key={category.id}
              id={category.name}
              label={category.name}
              selected={selectedCategories}
              setSelected={setSelectedCategories}
            />
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Price Range">
        <div className="space-y-1">
          <FilterCheckbox
            id="under50"
            label="Under Rs. 50,000"
            selected={selectedPrices}
            setSelected={setSelectedPrices}
          />
          <FilterCheckbox
            id="50to200"
            label="Rs. 50,000 - Rs. 200,000"
            selected={selectedPrices}
            setSelected={setSelectedPrices}
          />
          <FilterCheckbox
            id="above200"
            label="Above Rs. 200,000"
            selected={selectedPrices}
            setSelected={setSelectedPrices}
          />
        </div>
      </FilterSection>

      <FilterSection title="Condition">
        <div className="space-y-1">
          <FilterCheckbox
            id="new"
            label="New"
            selected={selectedConditions}
            setSelected={setSelectedConditions}
          />
          <FilterCheckbox
            id="used"
            label="Used"
            selected={selectedConditions}
            setSelected={setSelectedConditions}
          />
          <FilterCheckbox
            id="refurbished"
            label="Refurbished"
            selected={selectedConditions}
            setSelected={setSelectedConditions}
          />
        </div>
      </FilterSection>

      <FilterSection title="Brands">
        <div className="space-y-1 max-h-40 overflow-y-auto">
          {brands.map((brand: any) => (
            <FilterCheckbox
              key={brand.id}
              id={brand.name}
              label={brand.name}
              selected={selectedBrands}
              setSelected={setSelectedBrands}
            />
          ))}
        </div>
      </FilterSection>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-4 sm:py-8">
      <div className="container mx-auto px-3 sm:px-4">
        {/* Search Header */}
        <div className="mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 font-heading">
              Search Results
            </h1>
            <Link href="/products">
              <Button variant="outline" className="flex items-center gap-2">
                <ArrowLeft className="w-4 h-4" />
                Back to Products
              </Button>
            </Link>
          </div>
          {query && (
            <p className="text-gray-600 text-sm sm:text-base">
              Showing results for "
              <span className="font-semibold">{query}</span>" (
              {filteredProducts.length} products found)
            </p>
          )}
        </div>

        {/* Mobile Filter Toggle */}
        <div className="lg:hidden mb-4">
          <Button
            onClick={() => setShowMobileFilters(!showMobileFilters)}
            className="w-full flex items-center justify-between glossy-button"
          >
            <span className="flex items-center">
              <Filter className="w-4 h-4 mr-2" />
              Filters{" "}
              {areFiltersActive
                ? `(${
                    selectedCategories.length +
                    selectedBrands.length +
                    selectedPrices.length +
                    selectedConditions.length
                  })`
                : ""}
            </span>
            <ChevronDown
              className={`w-4 h-4 transition-transform ${
                showMobileFilters ? "rotate-180" : ""
              }`}
            />
          </Button>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Desktop Filters */}
          <div className="hidden lg:block lg:w-1/4">
            <FiltersSidebar />
          </div>

          {/* Mobile Filters Dropdown */}
          {showMobileFilters && (
            <div className="lg:hidden fixed inset-0 z-50 bg-black bg-opacity-50">
              <div className="absolute top-0 left-0 h-full w-4/5 max-w-sm bg-white overflow-y-auto p-4">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold">Filters</h2>
                  <button onClick={() => setShowMobileFilters(false)}>
                    <X className="w-6 h-6" />
                    <span className="sr-only">Close filters</span>
                  </button>
                </div>
                <FiltersSidebar />
                <div className="mt-6">
                  <Button
                    onClick={() => setShowMobileFilters(false)}
                    className="w-full glossy-button"
                  >
                    Apply Filters
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Results */}
          <div className="lg:w-3/4">
            {/* Sort Options */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
              <span className="text-gray-600 text-sm sm:text-base">
                {filteredProducts.length} products found
              </span>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <span className="text-sm text-gray-600 whitespace-nowrap">
                  Sort by:
                </span>
                <select
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full sm:w-auto"
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value)}
                >
                  <option value="relevance">Relevance</option>
                  <option value="low-high">Price: Low to High</option>
                  <option value="high-low">Price: High to Low</option>
                  <option value="newest">Newest First</option>
                </select>
              </div>
            </div>

            {/* Active Filters */}
            {areFiltersActive && (
              <div className="flex flex-wrap gap-2 mb-6">
                {selectedCategories.map((cat) => (
                  <span
                    key={cat}
                    className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full flex items-center"
                  >
                    {cat}
                    <button
                      onClick={() =>
                        toggleSelection(
                          cat,
                          selectedCategories,
                          setSelectedCategories
                        )
                      }
                      className="ml-1 text-blue-600 hover:text-blue-800"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                {selectedBrands.map((brand) => (
                  <span
                    key={brand}
                    className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full flex items-center"
                  >
                    {brand}
                    <button
                      onClick={() =>
                        toggleSelection(
                          brand,
                          selectedBrands,
                          setSelectedBrands
                        )
                      }
                      className="ml-1 text-green-600 hover:text-green-800"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                {selectedPrices.map((price) => (
                  <span
                    key={price}
                    className="bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded-full flex items-center"
                  >
                    {price === "under50" && "Under Rs. 50,000"}
                    {price === "50to200" && "Rs. 50,000 - 200,000"}
                    {price === "above200" && "Above Rs. 200,000"}
                    <button
                      onClick={() =>
                        toggleSelection(
                          price,
                          selectedPrices,
                          setSelectedPrices
                        )
                      }
                      className="ml-1 text-purple-600 hover:text-purple-800"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                {selectedConditions.map((condition) => (
                  <span
                    key={condition}
                    className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full flex items-center"
                  >
                    {condition.charAt(0).toUpperCase() + condition.slice(1)}
                    <button
                      onClick={() =>
                        toggleSelection(
                          condition,
                          selectedConditions,
                          setSelectedConditions
                        )
                      }
                      className="ml-1 text-yellow-600 hover:text-yellow-800"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* Products Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {filteredProducts.map((product: any) => {
                const productSpecs = getProductSpecs(product);
                return (
                  <div
                    key={product.id}
                    className="bg-white shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden cursor-pointer flex flex-col justify-between pb-4"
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
                          className="w-full h-40 sm:h-48 object-cover"
                        />
                        {product.is_offer && (
                          <div className="absolute bottom-2 left-2 bg-red-500 text-white text-xs font-semibold px-2 py-0.5 rounded">
                            {Math.round(
                              ((product.price - product.offer_price) /
                                product.price) *
                                100
                            )}
                            % OFF
                          </div>
                        )}
                        {product.condition && (
                          <div className="absolute top-2 right-2 bg-blue-500 text-white text-xs font-medium px-2 py-0.5 rounded">
                            {product.condition.charAt(0).toUpperCase() +
                              product.condition.slice(1)}
                          </div>
                        )}
                      </div>

                      <div className="p-3 sm:p-4">
                        <div className="text-xs text-blue-600 font-medium mb-1">
                          {
                            categories.find(
                              (category: any) =>
                                category.id === product.category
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
                              {product.is_offer && product.offer_price
                                ? formatPrice(product.offer_price)
                                : product.is_special &&
                                  product.special_price &&
                                  timeLeft[product.id] !== "Deal Ended"
                                ? formatPrice(product.special_price)
                                : formatPrice(product.price)}
                            </span>
                            {product.is_offer && product.price && (
                              <span className="text-xs text-gray-500 line-through ml-2">
                                {formatPrice(product.price)}
                              </span>
                            )}
                            {product.is_special && product.price && (
                              <span className="text-xs text-gray-500 line-through ml-2">
                                {timeLeft[product.id] !== "Deal Ended"
                                  ? formatPrice(product.price)
                                  : formatPrice(product.special_price)}
                              </span>
                            )}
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

                        {product.is_special && (
                          <div className="text-xs text-gray-600 mb-2">
                            Ends in: {timeLeft[product.id] || "Loading..."}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-2 px-3 sm:px-4">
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
                      <Button
                        variant="outline"
                        className="text-xs px-3"
                        onClick={(e) => {
                          e.stopPropagation();
                          router.push(
                            `/products/${product.id}-${slugify(product.name)}`
                          );
                        }}
                        disabled={
                          product.availability !== "in_stock" ||
                          product.stock_qty <= 0
                        }
                      >
                        View
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* No Results */}
            {filteredProducts.length === 0 && (
              <div className="text-center py-12">
                <Search className="w-12 h-12 sm:w-16 sm:h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2 font-heading">
                  No results found
                </h3>
                <p className="text-gray-600 mb-6 text-sm sm:text-base">
                  Try adjusting filters or search keywords.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Button onClick={clearAllFilters} className="glossy-button">
                    Clear All Filters
                  </Button>
                  <Link href="/categories">
                    <Button variant="outline">Browse Categories</Button>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SearchPage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  const [categories, setCategories] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      const categories = await getcategories();
      const brands = await getBrands();
      setCategories(categories);
      setBrands(brands);
    };
    fetchData();
  }, []);

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-50 py-8">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <ProductSkeleton key={i} />
              ))}
            </div>
          </div>
        </div>
      }
    >
      <SearchResults
        searchParams={searchParams}
        categories={categories}
        brands={brands}
      />
    </Suspense>
  );
}
