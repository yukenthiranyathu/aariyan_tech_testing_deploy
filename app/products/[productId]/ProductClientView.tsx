// app/products/[productId]/ProductClientView.tsx
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { notFound, useRouter } from "next/navigation";
import {
  Star,
  ShoppingCart,
  Heart,
  Share2,
  Truck,
  Shield,
  RotateCcw,
  CheckCircle,
  Minus,
  Plus,
  Eye,
  MessageCircle,
  ThumbsUp,
  ThumbsDown,
  ChevronLeft,
  ChevronRight,
  Timer,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { addOrder, setCurrentOrder } from "@/store/slices/orderSlice";
import { RootState } from "@/store/store";
import AuthPopup from "@/components/AuthPopup";
import { useToast } from "@/components/toast/ToastProvider";
import { useAppSelector } from "@/store/hooks";
import { addToCart, updateCartItemQuantity } from "@/store/slices/cartSlice";
import { getcategories } from "@/lib/api/categories/route";
import { getProductById, updateProductStock } from "@/lib/api/products/route";
import { getSiteSettings } from "@/lib/api/site_settings/route";

interface ProductClientViewProps {
  params: { productId: string };
}

// Interfaces for order management
export interface OrderedProduct {
  id?: string | number;
  name?: string;
  price?: number;
  description?: string;
  product_id?: string;
  quantity?: number;
  images?: any[];
  category?: string;
}

export interface Order {
  id: string;
  created_at: string;
  uid?: string;
  status: [
    {
      value: string;
      date?: string;
    }
  ];
  total?: number;
  delivery_fee?: number;
  delivery_type?: string;
  selected_address?: number;
  selected_payment_details?: number;
  ordered_products?: OrderedProduct[];
  address?: any;
}

function ImageGallery({
  images,
  productName,
}: {
  images: any[];
  productName: string;
}) {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const nextImage = () => {
    setSelectedImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setSelectedImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const selectImage = (index: number) => {
    setSelectedImageIndex(index);
  };

  return (
    <div className="space-y-4">
      {/* Main Image */}
      <div className="glossy-card rounded-lg overflow-hidden relative">
        <img
          src={images[selectedImageIndex]?.url || "/api/placeholder/500/500"}
          alt={`${productName} - Image ${selectedImageIndex + 1}`}
          className="w-full h-96 object-cover"
        />

        {/* Navigation Arrows */}
        {images.length > 1 && (
          <>
            <button
              onClick={prevImage}
              className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition-colors"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={nextImage}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition-colors"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </>
        )}

        {/* Image Counter */}
        {images.length > 1 && (
          <div className="absolute bottom-4 right-4 bg-black/70 text-white text-sm px-3 py-1 rounded-full">
            {selectedImageIndex + 1} / {images.length}
          </div>
        )}
      </div>

      {/* Thumbnail Images */}
      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-2">
          {images.map((image: any, index: number) => (
            <button
              key={index}
              onClick={() => selectImage(index)}
              className={`glossy-card rounded-lg overflow-hidden cursor-pointer transition-all ${
                index === selectedImageIndex
                  ? "ring-2 ring-blue-500 scale-105"
                  : "hover:ring-2 hover:ring-blue-500"
              }`}
            >
              <img
                src={image.url || "/api/placeholder/100/100"}
                alt={`${productName} - Thumbnail ${index + 1}`}
                className="w-full h-20 object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ProductClientView({ params }: ProductClientViewProps) {
  const [activeTab, setActiveTab] = useState("description");
  const [quantity, setQuantity] = useState(1);
  const dispatch = useDispatch();
  const router = useRouter();
  const { user } = useSelector((state: RootState) => state.authSlice);
  const [isAuthPopupOpen, setIsAuthPopupOpen] = useState(false);
  const toast = useToast();
  const [product, setProduct] = useState<any>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [timeLeft, setTimeLeft] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [id] = params.productId.split("-");
  const [settings, setSettings] = useState<any>(null);
  const cart = useAppSelector((state) => state.cartSlice.items);

  const fetchProductById = async () => {
    try {
      // setLoading(true);
      const productData = await getProductById(id);
      setProduct(productData);
      if (!productData) return notFound();
    } catch (error) {
      console.error("Error fetching product by id:", error);
      return null;
    } finally {
      setLoading(false);
    }
  };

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
    fetchSettings();
  }, [fetchSettings]);

  useEffect(() => {
    fetchProductById();
  }, [id]);

  // Timer effect for special deals
  useEffect(() => {
    if (!product || !product.is_special || !product.special_end_time) return;

    const timer = setInterval(() => {
      const now = new Date().getTime();
      const endTime = new Date(product.special_end_time + "Z").getTime();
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

        setTimeLeft(`${days}d ${hours}h ${minutes}m ${seconds}s`);
      } else {
        setTimeLeft("Deal Ended");
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [product]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await getcategories();
        setCategories(data);
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };
    fetchCategories();
  }, []);

  const formatPrice = (price: number) => {
    return `Rs. ${price?.toLocaleString() || "0"}`;
  };

  // Function to extract key features from product data
  const getKeyFeatures = () => {
    if (!product) return [];

    const features = [];

    // Add relevant features based on available data
    if (product.processor) features.push(product.processor);
    if (product.ram) features.push(product.ram);
    if (product.storage) features.push(product.storage);
    if (product.display_size) features.push(`${product.display_size} Display`);
    if (product.gpu) features.push(product.gpu);
    if (product.operating_system) features.push(product.operating_system);
    if (product.battery_capacity)
      features.push(`${product.battery_capacity} Battery`);

    // If no features found, use some default ones
    if (features.length === 0) {
      return [
        "High-performance processor",
        "Ample memory and storage",
        "Crisp display quality",
        "Long battery life",
        "Premium build quality",
      ];
    }

    return features.slice(0, 4); // Return up to 4 features
  };

  // Function to get all specifications
  const getSpecifications = () => {
    if (!product) return [];

    const specs = [];

    // Add all available specifications
    if (product.processor)
      specs.push({ name: "Processor", value: product.processor });
    if (product.ram) specs.push({ name: "RAM", value: product.ram });
    if (product.storage)
      specs.push({ name: "Storage", value: product.storage });
    if (product.display_size)
      specs.push({ name: "Display Size", value: product.display_size });
    if (product.display_type)
      specs.push({ name: "Display Type", value: product.display_type });
    if (product.resolution)
      specs.push({ name: "Resolution", value: product.resolution });
    if (product.gpu) specs.push({ name: "Graphics", value: product.gpu });
    if (product.operating_system)
      specs.push({ name: "Operating System", value: product.operating_system });
    if (product.battery_capacity)
      specs.push({ name: "Battery Capacity", value: product.battery_capacity });
    if (product.camera_specs)
      specs.push({ name: "Camera", value: product.camera_specs });
    if (product.weight) specs.push({ name: "Weight", value: product.weight });
    // if (product.dimensions)
    //   specs.push({
    //     name: "Dimensions",
    //     value: JSON.stringify(product.dimensions),
    //   });
    if (product.connectivity)
      specs.push({ name: "Connectivity", value: product.connectivity });
    if (product.ports) specs.push({ name: "Ports", value: product.ports });
    if (product.warranty)
      specs.push({ name: "Warranty", value: product.warranty });

    return specs;
  };

  const handleBuyNow = () => {
    if (!user) {
      setIsAuthPopupOpen(true);
      toast.info("Please login to buy this product.");
      return;
    }

    if (!product) return;

    // if (product.is_special && timeLeft === "Deal Ended") {
    //   toast.error("Deal ended");
    //   return;
    // }

    const price =
      product.is_offer && product.offer_price
        ? product.offer_price
        : product.is_special &&
          product.special_price &&
          timeLeft !== "Deal Ended"
        ? product.special_price
        : product.price;

    const orderedProduct: OrderedProduct = {
      id: product.id,
      name: product.name,
      price: price,
      description: product.description,
      category: product.category,
      product_id: product.id,
      quantity: quantity,
      images: product.images || [],
    };

    const subtotal = price * quantity;
    const shipping =
      subtotal > 15000 ? 0 : subtotal > 0 ? settings.shipping_fee : 0;
    const sub_total = subtotal;
    const total = subtotal + shipping;

    const currentOrder: any = {
      id: `order-${Date.now()}`,
      created_at: new Date().toISOString(),
      uid: user.id,
      status: [
        {
          value: "Pending",
          date: new Date().toISOString(),
        },
      ],
      total: total,
      sub_total: sub_total,
      delivery_fee: shipping,
      delivery_type: "standard",
      ordered_products: [orderedProduct],
    };

    // Add order to Redux store
    dispatch(setCurrentOrder(currentOrder));
    localStorage.setItem("cartOrder", "false");
    // Redirect to checkout page
    router.push("/checkout");
  };

  const incrementQuantity = () => {
    if (product && product.stock_qty && quantity < product.stock_qty) {
      setQuantity((prev) => prev + 1);
    }
  };

  const decrementQuantity = () => {
    setQuantity((prev) => (prev > 1 ? prev - 1 : 1));
  };

  const handleAddToCart = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (!product) return;

    const isAdded = cart?.find((item: any) => item.id === product.id);
    let qty = 0;
    if (isAdded) {
      qty = isAdded.quantity + quantity;
    }

    // if (product.is_special && timeLeft === "Deal Ended") {
    //   toast.error("Deal ended");
    //   return;
    // }

    try {
      // const newStock = product.stock_qty - quantity;
      // await updateProductStock(product.id, newStock);
      // fetchProductById();

      if (isAdded) {
        // dispatch(updateCartItemQuantity({ id: product.id, quantity: qty }));
        toast.info("Item already added to cart");
        return;
      } else {
        dispatch(
          addToCart({
            id: product.id,

            quantity: quantity,
          })
        );
      }

      setQuantity(1);

      toast.success("Product added to cart successfully!");
    } catch (error) {
      console.error("Error adding product to cart:", error);
      toast.error("Failed to add product to cart");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading product...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return notFound();
  }

  const keyFeatures = getKeyFeatures();
  const specifications = getSpecifications();
  const maxQuantity = product.stock_qty || 1;

  return (
    <div className="min-h-screen bg-gray-50">
      <AuthPopup
        isOpen={isAuthPopupOpen}
        onClose={() => setIsAuthPopupOpen(false)}
      />
      {/* Breadcrumb */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-3">
          <nav className="flex items-center space-x-2 text-sm text-gray-600">
            <Link href="/" className="hover:text-blue-600">
              Home
            </Link>
            <span>/</span>
            <Link href="/categories" className="hover:text-blue-600">
              Categories
            </Link>
            <span>/</span>
            <Link
              href={`/categories/${product.category}`}
              className="hover:text-blue-600"
            >
              {categories.find((c) => c.id === product.category)?.name ||
                "Category"}
            </Link>
            <span>/</span>
            <span className="text-gray-900">{product.name}</span>
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Product Main Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Product Images */}
          <ImageGallery
            images={product.images || []}
            productName={product.name}
          />

          {/* Product Info */}
          <div className="space-y-6">
            {/* Header */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <Badge
                  variant="outline"
                  className="text-blue-600 border-blue-600"
                >
                  {product.condition}
                </Badge>
              </div>

              <h1 className="text-3xl font-bold text-gray-900 mb-2 font-heading">
                {product.name}
              </h1>
              {product.is_special && product.special_price && (
                <div className="backdrop-blur-sm text-red-500 font-bold px-2 rounded-lg">
                  <div className="flex items-center space-x-1">
                    <Timer className="w-4 h-4" />
                    <span className="text-md font-mono">
                      {timeLeft || "Loading..."}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Price */}
            <div className="border-t border-b py-4">
              <div className="flex items-center space-x-4 mb-2">
                <div className="text-4xl font-bold text-blue-600 font-heading">
                  {product.is_offer && product.offer_price
                    ? formatPrice(product.offer_price)
                    : product.is_special &&
                      product.special_price &&
                      timeLeft !== "Deal Ended"
                    ? formatPrice(product.special_price)
                    : formatPrice(product.price)}
                </div>
                {product.is_offer && product.price ? (
                  <div className="text-xl text-gray-500 line-through">
                    {formatPrice(product.price)}
                  </div>
                ) : null}

                {product.is_special && product.price ? (
                  <div className="text-xl text-gray-500 line-through">
                    {timeLeft !== "Deal Ended"
                      ? formatPrice(product.price)
                      : formatPrice(product.special_price)}
                  </div>
                ) : null}
              </div>
              {product.is_offer && product.price && product.offer_price && (
                <div className="text-green-600 font-semibold">
                  You save {formatPrice(product.price - product.offer_price)} (
                  {Math.round(
                    ((product.price - product.offer_price) / product.price) *
                      100
                  )}
                  % off)
                </div>
              )}
              {product.is_special && product.price && product.special_price && (
                <div className="text-green-600 font-semibold">
                  You save {formatPrice(product.price - product.special_price)}{" "}
                  (
                  {Math.round(
                    ((product.price - product.special_price) / product.price) *
                      100
                  )}
                  % off)
                </div>
              )}
            </div>

            {/* Stock Status */}
            <div className="flex items-center space-x-2">
              <CheckCircle
                className={`w-5 h-5 ${
                  product.availability === "in_stock" && product.stock_qty > 0
                    ? "text-green-500"
                    : "hidden"
                }`}
              />
              <span
                className={`font-semibold ${
                  product.availability === "in_stock" && product.stock_qty > 0
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {product.availability === "in_stock" && product.stock_qty > 0
                  ? "In Stock"
                  : "Out of Stock"}
              </span>
              {product.stock_qty ? (
                <span className="text-gray-600">
                  ({product.stock_qty} available)
                </span>
              ) : null}
            </div>

            {/* Key Features */}
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-3">
                Key Features
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {keyFeatures.map((feature, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                    <span className="text-sm text-gray-700">{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quantity & Actions */}
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <span className="font-semibold">Quantity:</span>
                <div className="flex items-center border border-gray-300 rounded">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={decrementQuantity}
                    disabled={quantity <= 1}
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <span className="px-4 py-1 border-l border-r">
                    {product.availability === "in_stock" &&
                    product.stock_qty > 0
                      ? quantity
                      : 0}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={incrementQuantity}
                    disabled={quantity >= maxQuantity}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                {maxQuantity > 0 && (
                  <span className="text-sm text-gray-500">
                    Max:{" "}
                    {product.availability === "in_stock" &&
                    product.stock_qty > 0
                      ? maxQuantity
                      : 0}
                  </span>
                )}
              </div>

              <div className="flex space-x-3">
                <Button
                  className="flex-1 glossy-button text-lg py-3"
                  onClick={(e) => handleAddToCart(e)}
                  disabled={
                    product.availability === "in_stock" && product.stock_qty > 0
                      ? false
                      : true
                  }
                >
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  Add to Cart
                </Button>
                <Button
                  className="flex-1 bg-orange-500 hover:bg-orange-600 text-white text-lg py-3"
                  onClick={handleBuyNow}
                  disabled={
                    product.availability === "in_stock" && product.stock_qty > 0
                      ? false
                      : true
                  }
                >
                  Buy Now
                </Button>
              </div>
            </div>

            {/* Service Features */}
            <div className="grid grid-cols-3 gap-4 pt-4 border-t">
              <div className="text-center">
                <Truck className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                <div className="text-sm font-semibold">Free Delivery</div>
                <div className="text-xs text-gray-600">Island Wide</div>
              </div>
              {product.condition === "new" && product.warranty ? (
                <div className="text-center">
                  <Shield className="w-8 h-8 text-green-600 mx-auto mb-2" />
                  <div className="text-sm font-semibold">Warranty</div>
                  <div className="text-xs text-gray-600">
                    {product.warranty || "Standard"}
                  </div>
                </div>
              ) : null}

              <div className="text-center">
                <RotateCcw className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                <div className="text-sm font-semibold">Easy Returns</div>
                <div className="text-xs text-gray-600">7 Day Policy</div>
              </div>
            </div>
          </div>
        </div>

        {/* Product Details Tabs */}
        <div className="glossy-card rounded-lg p-6 mb-12">
          <div className="border-b mb-6">
            <nav className="flex space-x-8">
              <button
                className={`pb-2 font-semibold ${
                  activeTab === "description"
                    ? "border-b-2 border-blue-600 text-blue-600"
                    : "text-gray-600 hover:text-blue-600"
                }`}
                onClick={() => setActiveTab("description")}
              >
                Description
              </button>
              <button
                className={`pb-2 font-semibold ${
                  activeTab === "specifications"
                    ? "border-b-2 border-blue-600 text-blue-600"
                    : "text-gray-600 hover:text-blue-600"
                }`}
                onClick={() => setActiveTab("specifications")}
              >
                Specifications
              </button>
              <button
                className={`pb-2 font-semibold ${
                  activeTab === "reviews"
                    ? "border-b-2 border-blue-600 text-blue-600"
                    : "text-gray-600 hover:text-blue-600"
                }`}
                onClick={() => setActiveTab("reviews")}
              >
                Reviews {product.ratings && `(${product.ratings})`}
              </button>
            </nav>
          </div>

          {/* Description Tab */}
          {activeTab === "description" && (
            <div className="prose max-w-none">
              <p className="text-gray-700 leading-relaxed mb-4">
                {product.description}
              </p>

              <h3 className="text-xl font-bold text-gray-900 mb-3">
                Features & Benefits
              </h3>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {keyFeatures.map((feature, index) => (
                  <li key={index} className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Specifications Tab */}
          {activeTab === "specifications" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {specifications.map((spec, index) => (
                <div key={index} className="flex justify-between py-2 border-b">
                  <span className="font-medium text-gray-700">
                    {spec.name}:
                  </span>
                  <span className="text-gray-600">{spec.value}</span>
                </div>
              ))}
            </div>
          )}

          {/* Reviews Tab */}
          {activeTab === "reviews" && (
            <div>
              <p className="text-gray-600">
                No reviews yet. Be the first to review this product!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
