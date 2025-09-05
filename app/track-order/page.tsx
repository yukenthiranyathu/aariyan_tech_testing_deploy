"use client";
import {
  Package,
  Truck,
  CheckCircle,
  Clock,
  XCircle,
  ArrowLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { changeOrderStatus, getOrderById } from "@/lib/api/orders/route";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAppSelector } from "@/store/hooks";
import { RootState } from "@/store/store";
import DeleteConfirmation from "@/components/DeleteConfirmation";

type OrderStatus =
  | "Pending"
  | "Confirmed"
  | "Processing"
  | "Out for Delivery"
  | "Delivered"
  | "Cancelled";

interface StatusEntry {
  value: OrderStatus;
  date: string;
}

export default function TrackOrderPage() {
  const [traceId, setTraceId] = useState<string | null>(null);
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const router = useRouter();
  const addresses = useAppSelector(
    (state: RootState) => state.addressSlice.addresses
  );
  const categories = useAppSelector(
    (state: RootState) => state.categorySlice.categories
  );
  const [address, setAddress] = useState<any>(null);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);

  useEffect(() => {
    // Get order ID from localStorage on client side only
    const trackId = localStorage.getItem("track-order-id");
    setTraceId(trackId);
  }, []);

  useEffect(() => {
    const fetchOrderStatus = async () => {
      if (!traceId) return;

      try {
        setLoading(true);
        const res = await getOrderById(traceId);
        console.log("order data", res);

        setOrder(res);

        // Find the selected address
        const selectedAddressObj = addresses.find(
          (addr: any) => addr.id === res.selected_address
        );
        setAddress(selectedAddressObj);
      } catch (error) {
        console.error("Error fetching order:", error);
        toast.error("Failed to fetch order details");
      } finally {
        setLoading(false);
      }
    };

    fetchOrderStatus();
  }, [traceId, addresses]);

  const handleCancelOrder = async () => {
    if (!order || !canCancelOrder(order.status)) {
      toast.error("Only pending or confirmed orders can be cancelled");
      return;
    }

    try {
      setCancelling(true);
      await changeOrderStatus(order.id, {
        value: "Cancelled",
        date: new Date().toISOString(),
      });
      toast.success("Order cancelled successfully");
      // Refresh order data
      const updatedOrder = await getOrderById(order.id);
      setOrder(updatedOrder);
    } catch (error) {
      console.error("Error cancelling order:", error);
      toast.error("Failed to cancel order");
    } finally {
      setCancelling(false);
      setIsCancelModalOpen(false);
    }
  };

  const canCancelOrder = (statusArray: StatusEntry[]) => {
    if (!statusArray || statusArray.length === 0) return false;
    const currentStatus = statusArray[statusArray.length - 1]?.value;
    return currentStatus === "Pending" || currentStatus === "Confirmed";
  };

  const getCurrentStatus = (statusArray: StatusEntry[] | StatusEntry) => {
    if (!statusArray) return "Pending";

    if (Array.isArray(statusArray)) {
      return statusArray.length === 0
        ? "Pending"
        : statusArray[statusArray.length - 1]?.value;
    } else {
      return statusArray.value || "Pending";
    }
  };

  // Enhanced function to get status date with fallback logic
  const getStatusDateWithFallback = (
    statusArray: any,
    targetStatus: OrderStatus
  ) => {
    // Return null if statusArray is falsy, not an array, or empty
    if (
      !statusArray ||
      !Array.isArray(statusArray) ||
      statusArray.length === 0
    ) {
      return null;
    }

    // First, try to find the exact status
    const exactStatusEntry = statusArray.find(
      (entry: any) => entry.value === targetStatus
    );

    if (exactStatusEntry) {
      return exactStatusEntry.date;
    }

    // Define status hierarchy
    const statusHierarchy: OrderStatus[] = [
      "Pending",
      "Confirmed",
      "Processing",
      "Out for Delivery",
      "Delivered",
    ];

    const targetIndex = statusHierarchy.indexOf(targetStatus);
    if (targetIndex === -1) return null;

    // Get the current highest status achieved
    const currentStatus = getCurrentStatus(statusArray);
    const currentIndex = statusHierarchy.indexOf(currentStatus as OrderStatus);

    // If the target status is beyond what we've achieved, return null
    if (targetIndex > currentIndex) return null;

    // Find the closest available status date that comes after or at the target status
    for (let i = targetIndex; i <= currentIndex; i++) {
      const statusAtIndex = statusHierarchy[i];
      const statusEntry = statusArray.find(
        (entry: any) => entry.value === statusAtIndex
      );
      if (statusEntry) {
        return statusEntry.date;
      }
    }

    // Fallback to the first available status date
    return statusArray[0]?.date || null;
  };
  const getStatusStep = (status: OrderStatus) => {
    switch (status) {
      case "Pending":
        return 1;
      case "Confirmed":
        return 2;
      case "Processing":
        return 3;
      case "Out for Delivery":
        return 4;
      case "Delivered":
        return 5;
      case "Cancelled":
        return 0;
      default:
        return 1;
    }
  };

  const getStatusIcon = (
    step: number,
    currentStep: number,
    isCancelled: boolean
  ) => {
    if (isCancelled && step > 1) {
      return (
        <XCircle className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-gray-400" />
      );
    }

    if (step < currentStep) {
      return (
        <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-white" />
      );
    } else if (step === currentStep) {
      switch (step) {
        case 1:
          return (
            <Clock className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-white" />
          );
        case 2:
          return (
            <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-white" />
          );
        case 3:
          return (
            <Package className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-white" />
          );
        case 4:
          return (
            <Truck className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-white" />
          );
        case 5:
          return (
            <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-white" />
          );
        default:
          return (
            <Clock className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-white" />
          );
      }
    } else {
      return (
        <Clock className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-gray-400" />
      );
    }
  };

  const getStatusDescription = (
    step: number,
    currentStep: number,
    isCancelled: boolean
  ) => {
    if (isCancelled && step > 1) {
      return "Order was cancelled";
    }

    const statusTexts = [
      "Your order has been received and is awaiting confirmation.",
      "Your order has been confirmed and is being prepared.",
      "Your order is being packed and prepared for shipment.",
      "Your order is on the way to your location!",
      "Your order has been delivered successfully.",
    ];

    if (step <= currentStep) {
      return statusTexts[step - 1];
    } else {
      const pendingTexts = [
        "Awaiting confirmation",
        "Awaiting processing",
        "Awaiting packaging",
        "Awaiting shipment",
        "Awaiting delivery",
      ];
      return pendingTexts[step - 1];
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-4 sm:py-8 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 sm:h-12 sm:w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-sm sm:text-base text-gray-600">
            Loading order details...
          </p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-4 sm:py-8">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8">
              <XCircle className="w-12 h-12 sm:w-16 sm:h-16 text-red-500 mx-auto mb-4" />
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-4">
                Order Not Found
              </h1>
              <p className="text-sm sm:text-base lg:text-lg text-gray-600 mb-6 sm:mb-8">
                We couldn't find the order you're looking for. Please check your
                order ID and try again.
              </p>
              <Button
                onClick={() => router.push("/")}
                className="w-full sm:w-auto"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Return to Home
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentStatus = getCurrentStatus(order.status);
  const statusStep = getStatusStep(currentStatus as OrderStatus);
  const isCancelled = currentStatus === "Cancelled";
  const canCancel = canCancelOrder(order.status);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-4 sm:py-6 lg:py-8">
      <div className="container mx-auto px-3 sm:px-4 lg:px-6">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="text-center mb-6 sm:mb-8 lg:mb-12">
            <Button
              variant="ghost"
              className="mb-4 sm:mb-6 flex items-center justify-center sm:inline-flex hover:bg-white/80 transition-colors"
              onClick={() => router.push("/")}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold text-gray-900 mb-2 sm:mb-4 font-heading tracking-tight">
              Track Your Order
            </h1>
            <p className="text-sm sm:text-base lg:text-lg text-gray-600 max-w-2xl mx-auto">
              Real-time updates on your delivery status with detailed tracking
              information
            </p>
          </div>

          {/* Main Order Card */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            {/* Order Header */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-4 sm:p-6 lg:p-8 text-white">
              <div className="flex flex-col lg:flex-row justify-between items-start gap-4">
                <div className="flex-1">
                  <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold mb-2">
                    Order #{order.id}
                  </h2>
                  <p className="text-sm sm:text-base text-blue-100 mb-3">
                    Placed on {formatDate(order.created_at)}
                  </p>
                  <div
                    className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-colors ${
                      isCancelled
                        ? "bg-red-500 text-white"
                        : currentStatus === "Delivered"
                        ? "bg-green-500 text-white"
                        : "bg-white text-blue-700"
                    }`}
                  >
                    {currentStatus === "Out for Delivery"
                      ? "🚚 Out for Delivery"
                      : currentStatus === "Delivered"
                      ? "✅ Delivered"
                      : isCancelled
                      ? "❌ Cancelled"
                      : currentStatus}
                  </div>
                </div>

                {canCancel && (
                  <Button
                    variant="destructive"
                    onClick={() => setIsCancelModalOpen(true)}
                    disabled={cancelling}
                    className="w-full lg:w-auto bg-red-500 hover:bg-red-600 border-0"
                  >
                    {cancelling ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Cancelling...
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4 mr-2" />
                        Cancel Order
                      </>
                    )}
                  </Button>
                )}
              </div>
            </div>

            <div className="p-4 sm:p-6 lg:p-8">
              {/* Order Items Section */}
              <div className="mb-8 lg:mb-12">
                <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 mb-4 sm:mb-6 flex items-center">
                  <Package className="w-5 h-5 sm:w-6 sm:h-6 mr-2 text-blue-600" />
                  Order Items
                </h3>
                <div className="grid gap-3 sm:gap-4">
                  {order.ordered_products.map((product: any, index: number) => (
                    <div
                      key={index}
                      className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-3 sm:p-4 lg:p-6 flex items-center space-x-3 sm:space-x-4 hover:shadow-md transition-shadow"
                    >
                      <img
                        src={
                          product.images?.[0]?.url ||
                          "https://images.pexels.com/photos/2115257/pexels-photo-2115257.jpeg?auto=compress&cs=tinysrgb&w=100"
                        }
                        alt={product.name}
                        className="w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20 object-cover rounded-xl shadow-sm"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-gray-900 text-sm sm:text-base lg:text-lg truncate">
                          {product.name}
                        </h4>
                        <p className="text-xs sm:text-sm lg:text-base text-gray-600 mt-1">
                          Quantity:{" "}
                          <span className="font-medium">
                            {product.quantity}
                          </span>
                        </p>
                        <p className="text-xs sm:text-sm lg:text-base text-gray-600 truncate">
                          Category:{" "}
                          <span className="font-medium">
                            {
                              categories.find(
                                (cat: any) => cat.id === product.category
                              )?.name
                            }
                          </span>
                        </p>
                      </div>
                      <div className="text-base sm:text-lg lg:text-xl font-bold text-blue-600 whitespace-nowrap">
                        Rs.{" "}
                        {product.offer_price * product.quantity ||
                          product.price * product.quantity}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Order Summary */}
                <div className="mt-6 lg:mt-8 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 sm:p-6">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center text-sm sm:text-base lg:text-lg">
                      <span className="text-gray-600">Subtotal:</span>
                      <span className="font-semibold text-gray-900">
                        Rs.{" "}
                        {(order.total - order.delivery_fee).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-sm sm:text-base lg:text-lg">
                      <span className="text-gray-600">Delivery Fee:</span>
                      <span className="font-semibold text-gray-900">
                        Rs. {order.delivery_fee.toLocaleString()}
                      </span>
                    </div>
                    <hr className="border-gray-200" />
                    <div className="flex justify-between items-center text-lg sm:text-xl lg:text-2xl font-bold text-blue-600">
                      <span>Total:</span>
                      <span>Rs. {order.total.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Enhanced Tracking Progress */}
              {!isCancelled && (
                <div className="mb-8 lg:mb-12">
                  <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 mb-6 sm:mb-8 flex items-center">
                    <Truck className="w-5 h-5 sm:w-6 sm:h-6 mr-2 text-blue-600" />
                    Delivery Status
                  </h3>

                  <div className="relative w-full">
                    {/* Progress Bar Background */}
                    <div className="absolute top-6 left-0 w-full h-1 bg-gray-200 rounded-full"></div>

                    {/* Progress Bar Active Fill */}
                    <div
                      className="absolute top-6 left-0 h-1 bg-gradient-to-r from-green-500 to-green-600 rounded-full transition-all duration-1000 ease-in-out"
                      style={{
                        width: `${Math.max(0, ((statusStep - 1) / 3.6) * 100)}%`, // 4 steps between 5 points
                      }}
                    ></div>

                    {/* Status Steps */}
                    <div className="flex justify-between items-start relative z-10">
                      {[
                        {
                          step: 1,
                          status: "Pending",
                          label: "Order Pending",
                          icon: "📋",
                        },
                        {
                          step: 2,
                          status: "Confirmed",
                          label: "Order Confirmed",
                          icon: "✅",
                        },
                        {
                          step: 3,
                          status: "Processing",
                          label: "Processing",
                          icon: "📦",
                        },
                        {
                          step: 4,
                          status: "Out for Delivery",
                          label: "Out for Delivery",
                          icon: "🚚",
                        },
                        {
                          step: 5,
                          status: "Delivered",
                          label: "Delivered",
                          icon: "🎉",
                        },
                      ].map(({ step, status, label, icon }) => {
                        const statusDate = getStatusDateWithFallback(
                          order.status,
                          status as OrderStatus
                        );
                        const isCompleted = step <= statusStep;
                        const isCurrent = step === statusStep;

                        return (
                          <div
                            key={step}
                            className="flex flex-col items-center text-center w-full"
                          >
                            {/* Step Circle */}
                            <div
                              className={`w-10 h-10 flex items-center justify-center rounded-full transition-all duration-300 ${
                                isCompleted
                                  ? "bg-gradient-to-br from-green-500 to-green-600 text-white shadow-lg transform scale-110"
                                  : "bg-gray-200 text-gray-500"
                              } ${
                                isCurrent
                                  ? "ring-4 ring-blue-200 ring-opacity-50"
                                  : ""
                              }`}
                            >
                              {getStatusIcon(step, statusStep, isCancelled)}
                            </div>

                            {/* Label */}
                            <div className="mt-2">
                              <h4
                                className={`font-semibold text-sm sm:text-base ${
                                  isCompleted
                                    ? "text-blue-600"
                                    : "text-gray-600"
                                }`}
                              >
                                {label}
                              </h4>

                              {statusDate ? (
                                <p className="text-xs sm:text-sm text-gray-600 font-medium">
                                  {formatDate(statusDate)}
                                </p>
                              ) : (
                                <p className="text-xs sm:text-sm text-gray-400 italic">
                                  {isCurrent ? "In progress..." : "Pending"}
                                </p>
                              )}

                              <p className="text-xs sm:text-sm text-gray-500 mt-1 leading-relaxed">
                                {getStatusDescription(
                                  step,
                                  statusStep,
                                  isCancelled
                                )}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* Enhanced Delivery Information */}
              {address && (
                <div className="bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 rounded-2xl p-4 sm:p-6 lg:p-8 border border-blue-100">
                  <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 mb-4 sm:mb-6 flex items-center">
                    <div className="w-6 h-6 sm:w-8 sm:h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                      🏠
                    </div>
                    Delivery Information
                  </h3>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
                    <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
                      <h4 className="font-semibold text-gray-900 mb-3 text-sm sm:text-base lg:text-lg flex items-center">
                        📍 Delivery Address
                      </h4>
                      <div className="text-xs sm:text-sm lg:text-base text-gray-600 leading-relaxed space-y-1">
                        <p className="font-medium text-gray-900">
                          {address.first_name} {address.last_name}
                        </p>
                        <p>{address.address_line_one}</p>
                        {address.address_line_two && (
                          <p>{address.address_line_two}</p>
                        )}
                        <p>
                          {address.city}, {address.state}
                        </p>
                        <p>{address.postal_code}</p>
                        <p className="flex items-center gap-2 mt-2">
                          📱{" "}
                          <span className="font-medium">{address.phone}</span>
                        </p>
                      </div>
                    </div>
                    <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
                      <h4 className="font-semibold text-gray-900 mb-3 text-sm sm:text-base lg:text-lg flex items-center">
                        🚚 Delivery Method
                      </h4>
                      <p className="text-xs sm:text-sm lg:text-base text-gray-600 mb-4">
                        {order.delivery_type || "Standard Delivery"}
                      </p>
                      {order.order_notes && (
                        <>
                          <h4 className="font-semibold text-gray-900 mb-2 text-sm sm:text-base lg:text-lg flex items-center">
                            📝 Order Notes
                          </h4>
                          <div className="bg-gray-50 rounded-lg p-3 text-xs sm:text-sm lg:text-base text-gray-600">
                            {order.order_notes}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Additional Help Section */}
          {/* <div className="mt-8 text-center">
            <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm border border-gray-100">
              <p className="text-xs sm:text-sm text-gray-600 mb-3">
                Need help with your order? Contact our customer support team.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button
                  variant="outline"
                  className="text-blue-600 border-blue-200 hover:bg-blue-50"
                >
                  📞 Call Support
                </Button>
                <Button
                  variant="outline"
                  className="text-blue-600 border-blue-200 hover:bg-blue-50"
                >
                  💬 Live Chat
                </Button>
              </div>
            </div>
          </div> */}
        </div>
      </div>
      <DeleteConfirmation
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        onConfirm={() => handleCancelOrder()}
        // itemName={productToDelete}
        isLoading={cancelling}
        title="Cancel Order"
        description="Cancel Order"
        buttonConfirmText="Cancel Order"
        buttonConfirmTextLoading="Cancelling..."
      />
    </div>
  );
}
