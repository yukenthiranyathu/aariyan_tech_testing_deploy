"use client";

import { useState } from "react";
import {
  X,
  CheckCircle,
  MapPin,
  CreditCard,
  Package,
  Clock,
  Truck,
  User,
  Phone,
  Mail,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface Address {
  id: number;
  type: "home" | "work" | "other";
  first_name: string;
  last_name: string;
  phone: string;
  email: string;
  address_line_one: string;
  address_line_two?: string;
  city: string;
  province: string;
  postal_code: string;
}

interface OrderItem {
  id: string;
  name: string;
  price: number;
  offer_price?: number;
  is_offer: boolean;
  quantity: number;
  images: Array<{ url: string }>;
  category: string;
}

interface ConfirmOrderPopupProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  selectedAddress: any;
  selectedPaymentMethod: string | null;
  orderItems: any[];
  orderTotal: number;
  deliveryFee: number;
  orderNotes?: string;
  isLoading?: boolean;
  free_shipping_amount?: number;
}

const ConfirmOrderPopup: React.FC<ConfirmOrderPopupProps> = ({
  isOpen,
  onClose,
  onConfirm,
  selectedAddress,
  selectedPaymentMethod,
  orderItems,
  orderTotal,
  deliveryFee,
  orderNotes,
  isLoading = false,
  free_shipping_amount,
}) => {
  const [isConfirming, setIsConfirming] = useState(false);

  if (!isOpen) return null;

  const formatPrice = (price: number) => {
    return `Rs. ${price.toLocaleString()}`;
  };

  const getPaymentMethodTitle = (method: string | null) => {
    switch (method) {
      case "cash_on_delivery":
        return "Cash on Delivery";
      case "online_payment":
        return "Online Payment";
      case "contact_seller":
        return "Contact Seller";
      default:
        return "Unknown";
    }
  };

  const handleConfirmOrder = async () => {
    setIsConfirming(true);
    try {
      await onConfirm();
    } catch (error) {
      console.error("Error confirming order:", error);
    } finally {
      setIsConfirming(false);
    }
  };

  const subtotal = orderTotal - deliveryFee;
  const totalItems = orderItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm p-2 sm:p-4">
      <div className="glossy-card rounded-xl w-full max-w-xs sm:max-w-md md:max-w-lg lg:max-w-2xl xl:max-w-3xl max-h-[95vh] sm:max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white rounded-t-xl border-b px-3 sm:px-4 md:px-6 py-3 sm:py-4">
          <div className="flex items-start sm:items-center justify-between">
            <div className="flex items-start sm:items-center space-x-2 sm:space-x-3 flex-1 min-w-0">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                <CheckCircle className="w-4 h-4 sm:w-6 sm:h-6 text-blue-600" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-lg sm:text-xl font-bold text-gray-900 font-heading truncate">
                  Confirm Your Order
                </h2>
                <p className="text-xs sm:text-sm text-gray-600 line-clamp-2">
                  Please review your order details before confirming
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              disabled={isConfirming || isLoading}
              className="rounded-full w-7 h-7 sm:w-8 sm:h-8 p-0 ml-2 flex-shrink-0"
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </Button>
          </div>
        </div>

        <div className="px-3 sm:px-4 md:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6">
          {/* Delivery Address */}
          <div className="space-y-2 sm:space-y-3">
            <h3 className="font-semibold text-gray-900 flex items-center text-sm sm:text-base">
              <MapPin className="w-4 h-4 sm:w-5 sm:h-5 mr-2 text-blue-600 flex-shrink-0" />
              Delivery Address
            </h3>
            {selectedAddress ? (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 sm:p-4">
                <div className="flex flex-col sm:flex-row sm:items-center space-y-1 sm:space-y-0 sm:space-x-2 mb-2">
                  <span className="font-semibold text-gray-900 text-sm sm:text-base">
                    {selectedAddress.first_name} {selectedAddress.last_name}
                  </span>
                  <Badge
                    variant={
                      selectedAddress.type === "home" ? "default" : "secondary"
                    }
                    className="w-fit text-xs"
                  >
                    {selectedAddress.type.charAt(0).toUpperCase() +
                      selectedAddress.type.slice(1)}
                  </Badge>
                </div>
                <p className="text-xs sm:text-sm text-gray-700 mb-1">
                  {selectedAddress.address_line_one}
                  {selectedAddress.address_line_two &&
                    `, ${selectedAddress.address_line_two}`}
                </p>
                <p className="text-xs sm:text-sm text-gray-700 mb-2">
                  {selectedAddress.city}, {selectedAddress.province}{" "}
                  {selectedAddress.postal_code}
                </p>
                <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4 space-y-1 sm:space-y-0 text-xs sm:text-sm text-gray-600">
                  <div className="flex items-center space-x-1">
                    <Phone className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                    <span className="truncate">{selectedAddress.phone}</span>
                  </div>
                  {selectedAddress.email && (
                    <div className="flex items-center space-x-1">
                      <Mail className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                      <span className="truncate">{selectedAddress.email}</span>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 sm:p-4 flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 text-red-500 flex-shrink-0" />
                <span className="text-red-700 text-sm">
                  No delivery address selected
                </span>
              </div>
            )}
          </div>

          {/* Payment Method */}
          <div className="space-y-2 sm:space-y-3">
            <h3 className="font-semibold text-gray-900 flex items-center text-sm sm:text-base">
              <CreditCard className="w-4 h-4 sm:w-5 sm:h-5 mr-2 text-green-600 flex-shrink-0" />
              Payment Method
            </h3>
            {selectedPaymentMethod ? (
              <div className="bg-green-50 border border-green-200 rounded-lg p-3 sm:p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-white rounded-lg flex items-center justify-center flex-shrink-0">
                    {selectedPaymentMethod === "cash_on_delivery" ? (
                      <Truck className="w-4 h-4 sm:w-6 sm:h-6 text-green-600" />
                    ) : (
                      <CreditCard className="w-4 h-4 sm:w-6 sm:h-6 text-green-600" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="font-semibold text-gray-900 text-sm sm:text-base block">
                      {getPaymentMethodTitle(selectedPaymentMethod)}
                    </span>
                    <p className="text-xs sm:text-sm text-gray-600 line-clamp-2">
                      {selectedPaymentMethod === "cash_on_delivery"
                        ? "Pay when your order is delivered"
                        : "Online payment processing"}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 sm:p-4 flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 text-red-500 flex-shrink-0" />
                <span className="text-red-700 text-sm">
                  No payment method selected
                </span>
              </div>
            )}
          </div>

          {/* Order Items */}
          <div className="space-y-2 sm:space-y-3">
            <h3 className="font-semibold text-gray-900 flex items-center text-sm sm:text-base">
              <Package className="w-4 h-4 sm:w-5 sm:h-5 mr-2 text-purple-600 flex-shrink-0" />
              <span className="truncate">
                Order Items ({totalItems} item{totalItems > 1 ? "s" : ""})
              </span>
            </h3>
            <div className="border rounded-lg divide-y max-h-32 sm:max-h-48 overflow-y-auto">
              {orderItems.map((item) => (
                <div
                  key={item.id}
                  className="p-3 sm:p-4 flex items-center space-x-3"
                >
                  <img
                    src={item.images[0]?.url || "/api/placeholder/48/48"}
                    alt={item.name}
                    className="w-10 h-10 sm:w-12 sm:h-12 object-cover rounded-md flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-gray-900 text-xs sm:text-sm line-clamp-2">
                      {item.name}
                    </h4>
                    <div className="flex  justify-between mt-1">
                      <span className="text-xs sm:text-sm font-semibold text-blue-600">
                        {formatPrice(
                          item.is_offer && item.offer_price
                            ? item.offer_price
                            : item.price
                        )}
                      </span>
                      <span className="text-xs sm:text-sm text-gray-600 ">
                        Qty: {item.quantity}
                        <div className="text-xs sm:text-sm font-semibold text-gray-900">
                      {formatPrice(
                        (item.is_offer && item.offer_price
                          ? item.offer_price
                          : item.price) * item.quantity
                      )}
                    </div>
                      </span>
                    </div>
                  </div>
                  {/* <div className="text-right flex-shrink-0">
                    <div className="text-xs sm:text-sm font-semibold text-gray-900">
                      {formatPrice(
                        (item.is_offer && item.offer_price
                          ? item.offer_price
                          : item.price) * item.quantity
                      )}
                    </div>
                  </div> */}
                </div>
              ))}
            </div>
          </div>

          {/* Order Notes */}
          {orderNotes && (
            <div className="space-y-2">
              <h3 className="font-semibold text-gray-900 text-sm sm:text-base">
                Order Notes
              </h3>
              <div className="bg-gray-50 border rounded-lg p-3">
                <p className="text-xs sm:text-sm text-gray-700 break-words">
                  {orderNotes}
                </p>
              </div>
            </div>
          )}

          {/* Order Summary */}
          <div className="space-y-2 sm:space-y-3">
            <h3 className="font-semibold text-gray-900 text-sm sm:text-base">
              Order Summary
            </h3>
            <div className="bg-gray-50 border rounded-lg p-3 sm:p-4 space-y-2 sm:space-y-3">
              <div className="flex justify-between text-gray-600 text-sm">
                <span>Subtotal:</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-gray-600 text-sm">
                <span>Delivery Fee:</span>
                <span
                  className={
                    deliveryFee === 0 ? "text-green-600 font-semibold" : ""
                  }
                >
                  {deliveryFee === 0 ? "FREE" : formatPrice(deliveryFee)}
                </span>
              </div>
              {deliveryFee === 0 && (
                <div className="text-xs text-green-600">
                  Free delivery for orders over Rs. {free_shipping_amount}
                </div>
              )}
              <div className="border-t pt-2 sm:pt-3 flex justify-between text-base sm:text-lg font-bold text-gray-900">
                <span>Total:</span>
                <span className="text-blue-600">{formatPrice(orderTotal)}</span>
              </div>
            </div>
          </div>

          {/* Delivery Estimate */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 sm:p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 flex-shrink-0" />
              <span className="font-semibold text-blue-900 text-sm sm:text-base">
                Estimated Delivery
              </span>
            </div>
            <p className="text-xs sm:text-sm text-blue-800 leading-relaxed">
              Your order will be delivered within 2-3 business days. You'll
              receive tracking information once your order is shipped.
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="sticky bottom-0 bg-white rounded-b-xl border-t px-3 sm:px-4 md:px-6 py-3 sm:py-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between space-y-3 sm:space-y-0 sm:space-x-4">
            <Button
              variant="outline"
              onClick={onClose}
              disabled={isConfirming || isLoading}
              className="w-full sm:flex-1 text-sm"
            >
              Review Order
            </Button>
            <Button
              onClick={handleConfirmOrder}
              disabled={
                !selectedAddress ||
                !selectedPaymentMethod ||
                isConfirming ||
                isLoading ||
                orderItems.length === 0
              }
              className="w-full sm:flex-1 glossy-button text-sm"
            >
              {isConfirming ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Confirming...</span>
                </div>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  <span className="hidden sm:inline">
                    Confirm & Place Order
                  </span>
                  <span className="sm:hidden">Confirm Order</span>
                </>
              )}
            </Button>
          </div>

          {/* Validation Messages */}
          {(!selectedAddress || !selectedPaymentMethod) && (
            <div className="mt-3 text-center">
              <div className="text-xs sm:text-sm text-red-600 flex items-center justify-center space-x-1">
                <AlertTriangle className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                <span className="text-center">
                  <span className="hidden sm:inline">
                    Please select both delivery address and payment method
                  </span>
                  <span className="sm:hidden">
                    Select address and payment method
                  </span>
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ConfirmOrderPopup;
