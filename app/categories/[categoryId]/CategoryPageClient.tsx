// app/categories/[categoryId]/CategoryPageClient.tsx
"use client";

import { useState, useEffect } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Filter,
  Grid,
  List,
  ShoppingCart,
  X,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppSelector } from "@/store/hooks";
import { addToCart, updateCartItemQuantity } from "@/store/slices/cartSlice";
import { useDispatch } from "react-redux";
import { getProducts } from "@/lib/api/products/route";
import { useToast } from "@/components/toast/ToastProvider";

interface Product {
  id: number;
  name: string;
  category: number;
  sub_category?: string;
  brand: string;
  price: number;
  offer_price?: number;
  is_offer?: boolean;
  condition: string;
  created_at: string;
  images: { url: string }[];
  availability: string;
  stock_qty: number;
  is_special?: boolean;
  special_price?: any;
  special_end_time?: string;
  special_tags?: { name: string; color: string }[];
}

interface Category {
  id: string;
  name: string;
  subcategories?: { id: string; name: string }[];
}

interface Brand {
  id: string;
  name: string;
}

interface CategoryPageProps {
  categories: Category[];
  brands: Brand[];
}

export default function CategoryPageClient({
  categories,
  brands,
}: CategoryPageProps) {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const categoryId = params.categoryId;
  const [products, setProducts] = useState<Product[]>([]);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const toast = useToast();

  const fetchProducts = async () => {
    try {
      const response = await getProducts();
      const data = response.filter(
        (product: any) => String(product.category) === categoryId
      );
      setProducts(data);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [categoryId]);

  useEffect(() => {
    if (searchParams.get("sub_category")) {
      setSelectedSubcategories([searchParams.get("sub_category") || ""]);
    }
  }, [searchParams]);

  // State for filters
  const [selectedSubcategories, setSelectedSubcategories] = useState<string[]>(
    []
  );
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedPriceRanges, setSelectedPriceRanges] = useState<string[]>([]);
  const [selectedConditions, setSelectedConditions] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<string>("featured");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const cart = useAppSelector((state) => state.cartSlice.items);
  const dispatch = useDispatch();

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

  // Filtered products state
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);

  // Get initial category
  const category = categories.find((cat: any) => cat.id === Number(categoryId));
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

  if (!category) {
    return <div>Category not found</div>;
  }

  // Initialize filters from URL params on component mount
  // Initialize filters from URL params on component mount
  useEffect(() => {
    const subcategoryParams = searchParams.get("subcategory");
    const brandParams = searchParams.get("brand");
    const priceParams = searchParams.get("price");
    const conditionParams = searchParams.get("condition");
    const sortParam = searchParams.get("sort");

    if (subcategoryParams) {
      setSelectedSubcategories(subcategoryParams.split(","));
    }

    if (brandParams) {
      setSelectedBrands(brandParams.split(","));
    }

    if (priceParams) {
      setSelectedPriceRanges(priceParams.split(","));
    }

    if (conditionParams) {
      setSelectedConditions(conditionParams.split(","));
    }

    if (sortParam) {
      setSortBy(sortParam);
    }
  }, [searchParams]);

  // Apply filters whenever filter states change
  useEffect(() => {
    let result = products.filter(
      (product: Product) => product.category === Number(categoryId)
    );

    // Apply subcategory filter
    if (selectedSubcategories.length > 0) {
      result = result.filter(
        (product: Product) =>
          product.sub_category &&
          selectedSubcategories.includes(product.sub_category)
      );
    }

    // Apply brand filter
    if (selectedBrands.length > 0) {
      result = result.filter((product: Product) =>
        selectedBrands.includes(product.brand)
      );
    }

    // Apply price filter
    if (selectedPriceRanges.length > 0) {
      result = result.filter((product: Product) => {
        const price =
          product.is_offer && product.offer_price
            ? product.offer_price
            : product.price;

        return selectedPriceRanges.some((range) => {
          switch (range) {
            case "under-50000":
              return price < 50000;
            case "50000-100000":
              return price >= 50000 && price < 100000;
            case "100000-200000":
              return price >= 100000 && price < 200000;
            case "above-200000":
              return price >= 200000;
            default:
              return true;
          }
        });
      });
    }

    // Apply condition filter
    if (selectedConditions.length > 0) {
      result = result.filter((product: Product) =>
        selectedConditions.includes(product.condition)
      );
    }

    // Apply sorting
    switch (sortBy) {
      case "price-low":
        result.sort((a, b) => {
          const priceA = a.is_offer && a.offer_price ? a.offer_price : a.price;
          const priceB = b.is_offer && b.offer_price ? b.offer_price : b.price;
          return priceA - priceB;
        });
        break;
      case "price-high":
        result.sort((a, b) => {
          const priceA = a.is_offer && a.offer_price ? a.offer_price : a.price;
          const priceB = b.is_offer && b.offer_price ? b.offer_price : b.price;
          return priceB - priceA;
        });
        break;
      case "newest":
        result.sort((a, b) => {
          return (
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          );
        });
        break;
      default:
        // Default sorting (featured)
        break;
    }

    setFilteredProducts(result);
  }, [
    products,
    categoryId,
    selectedSubcategories,
    selectedBrands,
    selectedPriceRanges,
    selectedConditions,
    sortBy,
  ]);

  // Update URL with current filters
  const updateUrlParams = () => {
    const params = new URLSearchParams();

    if (selectedSubcategories.length > 0) {
      params.set("subcategory", selectedSubcategories.join(","));
    }

    if (selectedBrands.length > 0) {
      params.set("brand", selectedBrands.join(","));
    }

    if (selectedPriceRanges.length > 0) {
      params.set("price", selectedPriceRanges.join(","));
    }

    if (selectedConditions.length > 0) {
      params.set("condition", selectedConditions.join(","));
    }

    if (sortBy !== "featured") {
      params.set("sort", sortBy);
    }

    router.replace(`/categories/${categoryId}?${params.toString()}`, {
      scroll: false,
    });
  };

  // Handle filter changes
  // Handle filter changes
  const toggleFilter = (filterType: string, value: string) => {
    switch (filterType) {
      case "subcategory":
        setSelectedSubcategories((prev) =>
          prev.includes(value)
            ? prev.filter((item) => item !== value)
            : [...prev, value]
        );
        break;
      case "brand":
        setSelectedBrands((prev) =>
          prev.includes(value)
            ? prev.filter((item) => item !== value)
            : [...prev, value]
        );
        break;
      case "price":
        setSelectedPriceRanges((prev) =>
          prev.includes(value)
            ? prev.filter((item) => item !== value)
            : [...prev, value]
        );
        break;
      case "condition":
        setSelectedConditions((prev) =>
          prev.includes(value)
            ? prev.filter((item) => item !== value)
            : [...prev, value]
        );
        break;
    }
  };

  // Clear all filters
  const clearAllFilters = () => {
    setSelectedSubcategories([]);
    setSelectedBrands([]);
    setSelectedPriceRanges([]);
    setSelectedConditions([]);
    setSortBy("featured");
    router.replace(`/categories/${categoryId}`, {
      scroll: false,
    });
  };

  // Check if a filter is active
  const isFilterActive = (filterType: string, value: string) => {
    switch (filterType) {
      case "subcategory":
        return selectedSubcategories.includes(value);
      case "brand":
        return selectedBrands.includes(value);
      case "price":
        return selectedPriceRanges.includes(value);
      case "condition":
        return selectedConditions.includes(value);
      default:
        return false;
    }
  };

  // Check if any filters are active
  const areFiltersActive =
    selectedSubcategories.length > 0 ||
    selectedBrands.length > 0 ||
    selectedPriceRanges.length > 0 ||
    selectedConditions.length > 0;

  // Update URL when filters change (with debounce)
  useEffect(() => {
    const timeoutId = setTimeout(updateUrlParams, 300);
    return () => clearTimeout(timeoutId);
  }, [
    selectedSubcategories,
    selectedBrands,
    selectedPriceRanges,
    selectedConditions,
    sortBy,
  ]);

  const formatPrice = (price: number) => {
    return `Rs. ${price.toLocaleString()}`;
  };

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
        return;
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
    filterType,
  }: {
    id: string;
    label: string;
    selected: string[];
    filterType: string;
  }) => (
    <label className="flex items-center mb-2">
      <input
        type="checkbox"
        className="rounded border-gray-300 text-blue-600 mr-2"
        checked={selected.includes(id)}
        onChange={() => toggleFilter(filterType, id)}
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

      {category.subcategories && category.subcategories.length > 0 && (
        <FilterSection title="Subcategories">
          <div className="space-y-1 max-h-40 overflow-y-auto">
            {category.subcategories.map((sub: any, index) => (
              <FilterCheckbox
                key={index}
                id={sub.name}
                label={sub.name}
                selected={selectedSubcategories}
                filterType="subcategory"
              />
            ))}
          </div>
        </FilterSection>
      )}

      <FilterSection title="Price Range">
        <div className="space-y-1">
          <FilterCheckbox
            id="under-50000"
            label="Under Rs. 50,000"
            selected={selectedPriceRanges}
            filterType="price"
          />
          <FilterCheckbox
            id="50000-100000"
            label="Rs. 50,000 - Rs. 100,000"
            selected={selectedPriceRanges}
            filterType="price"
          />
          <FilterCheckbox
            id="100000-200000"
            label="Rs. 100,000 - Rs. 200,000"
            selected={selectedPriceRanges}
            filterType="price"
          />
          <FilterCheckbox
            id="above-200000"
            label="Above Rs. 200,000"
            selected={selectedPriceRanges}
            filterType="price"
          />
        </div>
      </FilterSection>

      {brands.length > 0 && (
        <FilterSection title="Brands">
          <div className="space-y-1 max-h-40 overflow-y-auto">
            {brands.map((brand: any) => (
              <FilterCheckbox
                key={brand.id}
                id={brand.name}
                label={brand.name}
                selected={selectedBrands}
                filterType="brand"
              />
            ))}
          </div>
        </FilterSection>
      )}

      <FilterSection title="Condition">
        <div className="space-y-1">
          <FilterCheckbox
            id="new"
            label="New"
            selected={selectedConditions}
            filterType="condition"
          />
          <FilterCheckbox
            id="used"
            label="Used"
            selected={selectedConditions}
            filterType="condition"
          />
          <FilterCheckbox
            id="refurbished"
            label="Refurbished"
            selected={selectedConditions}
            filterType="condition"
          />
        </div>
      </FilterSection>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-4 sm:py-8">
      <div className="container mx-auto px-3 sm:px-4">
        {/* Breadcrumb */}
        <div className="bg-white border-b mb-4">
          <div className="container mx-auto px-4 py-3">
            <div className="flex items-center space-x-2 text-sm">
              <Link href="/" className="text-gray-500 hover:text-blue-600">
                Home
              </Link>
              <span className="text-gray-300">/</span>
              <Link
                href="/categories"
                className="text-gray-500 hover:text-blue-600"
              >
                Categories
              </Link>
              <span className="text-gray-300">/</span>
              <span className="text-gray-900 font-medium">{category.name}</span>
            </div>
          </div>
        </div>

        {/* Category Header */}
        <section className="py-8 bg-gradient-to-r bg-[#b436f835] text-gray-900 relative overflow-hidden mb-6 rounded-lg">
          <div className="container mx-auto px-4 relative">
            <div className="max-w-4xl">
              <Link
                href="/categories"
                className="inline-flex items-center text-gray-700 hover:text-gray-900 mb-4"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Categories
              </Link>

              <h1 className="text-3xl lg:text-4xl font-bold mb-4">
                {category.name}
              </h1>

              <div className="flex flex-wrap gap-4 text-sm">
                <div className="bg-white/70 backdrop-blur-sm px-4 py-2 rounded-full">
                  {filteredProducts.length}+ Products Available
                </div>

                {areFiltersActive && (
                  <button
                    onClick={clearAllFilters}
                    className="bg-white/70 backdrop-blur-sm px-4 py-2 rounded-full hover:bg-white/90 transition-colors flex items-center"
                  >
                    Clear Filters
                    <X className="w-4 h-4 ml-1" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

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
                    selectedSubcategories.length +
                    selectedBrands.length +
                    selectedPriceRanges.length +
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
            {/* Sort and View Options */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {category.name}
                </h2>
                <p className="text-gray-600 text-sm">
                  Showing {filteredProducts.length} of{" "}
                  {
                    products.filter(
                      (p: any) => p.category === Number(categoryId)
                    ).length
                  }{" "}
                  products
                  {areFiltersActive && (
                    <span className="ml-2 text-blue-600">(Filtered)</span>
                  )}
                </p>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <span className="text-sm text-gray-600 whitespace-nowrap">
                  Sort by:
                </span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full sm:w-auto"
                >
                  <option value="featured">Featured</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="newest">Newest First</option>
                </select>

                {/* <div className="flex border border-gray-300 rounded-lg">
                  <Button
                    variant={viewMode === "grid" ? "secondary" : "ghost"}
                    size="sm"
                    className="p-2"
                    onClick={() => setViewMode("grid")}
                  >
                    <Grid className="w-4 h-4" />
                  </Button>
                  <Button
                    variant={viewMode === "list" ? "secondary" : "ghost"}
                    size="sm"
                    className="p-2"
                    onClick={() => setViewMode("list")}
                  >
                    <List className="w-4 h-4" />
                  </Button>
                </div> */}
              </div>
            </div>

            {/* Active Filters */}
            {areFiltersActive && (
              <div className="flex flex-wrap gap-2 mb-6">
                {selectedSubcategories.map((sub) => (
                  <span
                    key={sub}
                    className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full flex items-center"
                  >
                    {sub}
                    <button
                      onClick={() => toggleFilter("subcategory", sub)}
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
                      onClick={() => toggleFilter("brand", brand)}
                      className="ml-1 text-green-600 hover:text-green-800"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                {selectedPriceRanges.map((range) => (
                  <span
                    key={range}
                    className="bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded-full flex items-center"
                  >
                    {range === "under-50000" && "Under Rs. 50,000"}
                    {range === "50000-100000" && "Rs. 50,000 - 100,000"}
                    {range === "100000-200000" && "Rs. 100,000 - 200,000"}
                    {range === "above-200000" && "Above Rs. 200,000"}
                    <button
                      onClick={() => toggleFilter("price", range)}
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
                      onClick={() => toggleFilter("condition", condition)}
                      className="ml-1 text-yellow-600 hover:text-yellow-800"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* Products Grid */}
            {filteredProducts.length > 0 ? (
              <div
                className={`grid gap-4 sm:gap-6 ${
                  viewMode === "grid"
                    ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
                    : "grid-cols-2"
                }`}
              >
                {filteredProducts.map((product: Product) => {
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
                                ((product.price -
                                  (product.offer_price || product.price)) /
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
            ) : (
              <div className="bg-white rounded-lg p-8 text-center">
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No products found
                </h3>
                <p className="text-gray-600 mb-4">
                  Try adjusting your filters to see more results.
                </p>
                <Button variant="outline" onClick={clearAllFilters}>
                  Clear All Filters
                </Button>
              </div>
            )}

            {/* Pagination - Only show if there are many products */}
            {filteredProducts.length > 9 && (
              <div className="flex justify-center mt-8">
                <div className="flex space-x-2">
                  <Button variant="outline" disabled>
                    Previous
                  </Button>
                  <Button className="bg-blue-600 text-white hover:bg-blue-700">
                    1
                  </Button>
                  <Button variant="outline">2</Button>
                  <Button variant="outline">3</Button>
                  <Button variant="outline">Next</Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
