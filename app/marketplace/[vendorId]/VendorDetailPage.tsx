"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShoppingCart, Filter, X, ChevronDown, Grid, List } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppSelector } from "@/store/hooks";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "@/store/store";
import { useToast } from "@/components/toast/ToastProvider";
import { addToCart, updateCartItemQuantity } from "@/store/slices/cartSlice";
import { getVendorById } from "@/lib/api/vendors/route";
import { getProducts } from "@/lib/api/products/route";
import { getcategories } from "@/lib/api/categories/route";
import { getBrands } from "@/lib/api/brands/route";

interface VendorDetailPageProps {
  vendorId: number;
}

export default function VendorDetailPage({ vendorId }: VendorDetailPageProps) {
  const [vendor, setVendor] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<any[]>([]);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sortBy, setSortBy] = useState<string>("featured");

  // Filter states
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedPriceRanges, setSelectedPriceRanges] = useState<string[]>([]);
  const [selectedConditions, setSelectedConditions] = useState<string[]>([]);
  const [selectedAvailability, setSelectedAvailability] = useState<string[]>(
    []
  );

  const { user } = useAppSelector((state) => state.authSlice);
  const cart = useAppSelector((state) => state.cartSlice.items);
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const toast = useToast();

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch vendor info
        const vendorData = await getVendorById(vendorId);
        setVendor(vendorData[0]);

        // Fetch all data in parallel
        const [allProducts, allCategories, allBrands] = await Promise.all([
          getProducts(),
          getcategories(),
          getBrands(),
        ]);

        // Filter vendor products
        const vendorProducts = allProducts.filter(
          (p: any) => p.vendor === vendorId
        );
        setProducts(vendorProducts);
        setFilteredProducts(vendorProducts);

        setCategories(allCategories);
        setBrands(allBrands);
      } catch (err) {
        console.error("Error fetching data:", err);
      }
    };

    fetchData();
  }, [vendorId]);

  // Apply filters whenever filter states change
  useEffect(() => {
    let result = [...products];

    // Apply category filter
    if (selectedCategories.length > 0) {
      result = result.filter((product: any) =>
        selectedCategories.includes(String(product.category))
      );
    }

    // Apply brand filter
    if (selectedBrands.length > 0) {
      result = result.filter((product: any) =>
        selectedBrands.includes(product.brand)
      );
    }

    // Apply price filter
    if (selectedPriceRanges.length > 0) {
      result = result.filter((product: any) => {
        const price =
          product.is_offer && product.offer_price
            ? product.offer_price
            : product.is_special && product.special_price
            ? product.special_price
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
      result = result.filter((product: any) =>
        selectedConditions.includes(product.condition)
      );
    }

    // Apply availability filter
    if (selectedAvailability.length > 0) {
      result = result.filter((product: any) => {
        const isInStock =
          product.availability === "in_stock" && product.stock_qty > 0;
        return selectedAvailability.includes(
          isInStock ? "in_stock" : "out_of_stock"
        );
      });
    }

    // Apply sorting
    switch (sortBy) {
      case "price-low":
        result.sort((a, b) => {
          const priceA =
            a.is_offer && a.offer_price
              ? a.offer_price
              : a.is_special && a.special_price
              ? a.special_price
              : a.price;
          const priceB =
            b.is_offer && b.offer_price
              ? b.offer_price
              : b.is_special && b.special_price
              ? b.special_price
              : b.price;
          return priceA - priceB;
        });
        break;
      case "price-high":
        result.sort((a, b) => {
          const priceA =
            a.is_offer && a.offer_price
              ? a.offer_price
              : a.is_special && a.special_price
              ? a.special_price
              : a.price;
          const priceB =
            b.is_offer && b.offer_price
              ? b.offer_price
              : b.is_special && b.special_price
              ? b.special_price
              : b.price;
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
    selectedCategories,
    selectedBrands,
    selectedPriceRanges,
    selectedConditions,
    selectedAvailability,
    sortBy,
  ]);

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

  const toggleFilter = (filterType: string, value: string) => {
    switch (filterType) {
      case "category":
        setSelectedCategories((prev) =>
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
      case "availability":
        setSelectedAvailability((prev) =>
          prev.includes(value)
            ? prev.filter((item) => item !== value)
            : [...prev, value]
        );
        break;
    }
  };

  const clearAllFilters = () => {
    setSelectedCategories([]);
    setSelectedBrands([]);
    setSelectedPriceRanges([]);
    setSelectedConditions([]);
    setSelectedAvailability([]);
    setSortBy("featured");
  };

  const areFiltersActive =
    selectedCategories.length > 0 ||
    selectedBrands.length > 0 ||
    selectedPriceRanges.length > 0 ||
    selectedConditions.length > 0 ||
    selectedAvailability.length > 0;

  function slugify(text: string) {
    return text
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^\w-]+/g, "");
  }

  const handleAddToCart = (product: any) => {
    const isAdded = cart?.find((item: any) => item.id === product.id);
    let qty = isAdded ? isAdded.quantity + 1 : 1;

    try {
      if (isAdded) {
        // dispatch(updateCartItemQuantity({ id: product.id, quantity: qty }));
        toast.info("Item already added to cart");
        return;
      } else {
        dispatch(addToCart({ id: product.id, quantity: 1 }));
      }
      toast.success("Added to cart!");
    } catch (err) {
      console.error("Error adding to cart:", err);
      toast.error("Failed to add to cart");
    }
  };

  const formatPrice = (price: number) => `Rs. ${price.toLocaleString()}`;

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
    onToggle,
  }: {
    id: string;
    label: string;
    selected: string[];
    onToggle: () => void;
  }) => (
    <label className="flex items-center mb-2">
      <input
        type="checkbox"
        className="rounded border-gray-300 text-blue-600 mr-2"
        checked={selected.includes(id)}
        onChange={onToggle}
      />
      <span className="text-gray-700 text-sm">{label}</span>
    </label>
  );

  const FiltersSidebar = () => (
    <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm border border-gray-200">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-bold text-gray-900 flex items-center">
          <Filter className="w-5 h-5 mr-2" />
          Filters
        </h3>
        {areFiltersActive && (
          <button
            onClick={clearAllFilters}
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            Clear all
          </button>
        )}
      </div>

      {categories.length > 0 && (
        <FilterSection title="Categories">
          <div className="space-y-1 max-h-40 overflow-y-auto">
            {categories.map((category) => (
              <FilterCheckbox
                key={category.id}
                id={String(category.id)}
                label={category.name}
                selected={selectedCategories}
                onToggle={() => toggleFilter("category", String(category.id))}
              />
            ))}
          </div>
        </FilterSection>
      )}

      {brands.length > 0 && (
        <FilterSection title="Brands">
          <div className="space-y-1 max-h-40 overflow-y-auto">
            {brands.map((brand) => (
              <FilterCheckbox
                key={brand.id}
                id={brand.name}
                label={brand.name}
                selected={selectedBrands}
                onToggle={() => toggleFilter("brand", brand.name)}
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
            onToggle={() => toggleFilter("price", "under-50000")}
          />
          <FilterCheckbox
            id="50000-100000"
            label="Rs. 50,000 - Rs. 100,000"
            selected={selectedPriceRanges}
            onToggle={() => toggleFilter("price", "50000-100000")}
          />
          <FilterCheckbox
            id="100000-200000"
            label="Rs. 100,000 - Rs. 200,000"
            selected={selectedPriceRanges}
            onToggle={() => toggleFilter("price", "100000-200000")}
          />
          <FilterCheckbox
            id="above-200000"
            label="Above Rs. 200,000"
            selected={selectedPriceRanges}
            onToggle={() => toggleFilter("price", "above-200000")}
          />
        </div>
      </FilterSection>

      <FilterSection title="Condition">
        <div className="space-y-1">
          <FilterCheckbox
            id="new"
            label="New"
            selected={selectedConditions}
            onToggle={() => toggleFilter("condition", "new")}
          />
          <FilterCheckbox
            id="used"
            label="Used"
            selected={selectedConditions}
            onToggle={() => toggleFilter("condition", "used")}
          />
          <FilterCheckbox
            id="refurbished"
            label="Refurbished"
            selected={selectedConditions}
            onToggle={() => toggleFilter("condition", "refurbished")}
          />
        </div>
      </FilterSection>

      <FilterSection title="Availability">
        <div className="space-y-1">
          <FilterCheckbox
            id="in_stock"
            label="In Stock"
            selected={selectedAvailability}
            onToggle={() => toggleFilter("availability", "in_stock")}
          />
          <FilterCheckbox
            id="out_of_stock"
            label="Out of Stock"
            selected={selectedAvailability}
            onToggle={() => toggleFilter("availability", "out_of_stock")}
          />
        </div>
      </FilterSection>
    </div>
  );

  if (!vendor) {
    return (
      <div className="py-16 text-center text-gray-500">Loading vendor...</div>
    );
  }

  return (
    <section className="py-8 bg-gray-50 min-h-screen">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Vendor Header - Facebook-style */}
        <div className=" overflow-hidden mb-8">
          {/* Cover Image */}
          <div className="h-48 sm:h-64 w-full overflow-hidden relative bg-gray-200">
            {vendor.cover_image ? (
              <img
                src={vendor.cover_image}
                alt={vendor.shop_name || vendor.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-r from-blue-100 to-indigo-100 flex items-center justify-center">
                <div className="text-gray-400 text-lg">No cover image</div>
              </div>
            )}
          </div>

          {/* Profile Section */}
          <div className="px-6 pb-6 ">
            {/* Logo and Basic Info */}
            <div className="flex flex-col sm:flex-row items-start sm:items-end -mt-12 sm:-mt-16 relative p-4">
              {/* Logo */}
              <div className="bg-white p-1 rounded-full shadow-lg mb-4 sm:mb-0">
                {vendor.logo_image ? (
                  <img
                    src={vendor.logo_image}
                    alt={vendor.shop_name || vendor.name}
                    className="w-24 h-24 sm:w-32 sm:h-32 rounded-full object-cover border-4 border-white"
                  />
                ) : (
                  <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-gray-200 border-4 border-white flex items-center justify-center">
                    <span className="text-gray-400 text-sm">No logo</span>
                  </div>
                )}
              </div>

              {/* Vendor Info */}
              <div className="sm:ml-4 sm:mb-4 flex-1">
                <h1 className="text-2xl sm:text-3xl font-bold text-white">
                  {vendor.shop_name || vendor.name}
                </h1>
                {vendor.shop_type && (
                  <p className="text-gray-600 mt-1 italic">
                    {vendor.shop_type}
                  </p>
                )}
                {vendor.description && (
                  <p className="text-gray-700 mt-2 text-sm sm:text-base">
                    {vendor.description}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Vendor Products Header */}
        <div className="text-center mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">
            Products by {vendor.shop_name || vendor.name}
          </h2>
          <p className="text-sm text-gray-600">
            Browse products available from this vendor
          </p>
        </div>

        {/* Mobile Filter Toggle */}
        <div className="lg:hidden mb-4">
          <Button
            onClick={() => setShowMobileFilters(!showMobileFilters)}
            className="w-full flex items-center justify-between"
            variant="outline"
          >
            <span className="flex items-center">
              <Filter className="w-4 h-4 mr-2" />
              Filters{" "}
              {areFiltersActive
                ? `(${
                    selectedCategories.length +
                    selectedBrands.length +
                    selectedPriceRanges.length +
                    selectedConditions.length +
                    selectedAvailability.length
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
                    className="w-full"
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
                <p className="text-gray-600 text-sm">
                  Showing {filteredProducts.length} of {products.length}{" "}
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
                {selectedCategories.map((categoryId) => {
                  const category = categories.find(
                    (c) => String(c.id) === categoryId
                  );
                  return category ? (
                    <span
                      key={categoryId}
                      className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full flex items-center"
                    >
                      {category.name}
                      <button
                        onClick={() => toggleFilter("category", categoryId)}
                        className="ml-1 text-blue-600 hover:text-blue-800"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ) : null;
                })}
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
                {selectedAvailability.map((availability) => (
                  <span
                    key={availability}
                    className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded-full flex items-center"
                  >
                    {availability === "in_stock" ? "In Stock" : "Out of Stock"}
                    <button
                      onClick={() => toggleFilter("availability", availability)}
                      className="ml-1 text-gray-600 hover:text-gray-800"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {filteredProducts.length > 0 ? (
              <div
                className={`grid gap-4 sm:gap-6 ${
                  viewMode === "grid"
                    ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
                    : "grid-cols-2"
                }`}
              >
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
          </div>
        </div>
      </div>
    </section>
  );
}
