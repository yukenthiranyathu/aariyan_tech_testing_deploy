"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  MapPin,
  User,
  Phone,
  Mail,
  CreditCard,
  Truck,
  MessageCircle,
  CheckCircle,
  AlertCircle,
  ArrowLeft,
  Edit,
  Plus,
  Minus,
  Package,
  Clock,
  Shield,
  Trash2,
  Save,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAppSelector } from "@/store/hooks";
import { RootState } from "@/store/store";
import {
  addNewAddress,
  updateAddresses,
  deleteAddress,
  getAddressesById,
} from "@/lib/api/address/route";
import { useDispatch } from "react-redux";
import {
  addAddress,
  updateAddress,
  removeAddress,
  selectAddress,
  setAddresses,
} from "@/store/slices/addressSlice";
import { useToast } from "@/components/toast/ToastProvider";
import {
  addOrder,
  setCurrentOrder,
  updateOrder,
} from "@/store/slices/orderSlice";
import { add } from "date-fns";
import { addNewOrder } from "@/lib/api/orders/route";
import { addNewOrderedProduct } from "@/lib/api/ordered_products/route";
import { addCart, updateCart } from "@/lib/api/cart/route";
import { addToCart, updateCartItemQuantity } from "@/store/slices/cartSlice";
import ConfirmOrderPopup from "@/components/ConfirmOrder";
import { getProducts, updateProductStock } from "@/lib/api/products/route";
import { getSiteSettings } from "@/lib/api/site_settings/route";

// Types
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

interface CartItem {
  id: string;
  name: string;
  price: number;
  offer_price?: number;
  is_offer: boolean;
  quantity: number;
  image: string;
  category: string;
}

interface PaymentMethod {
  id: string;
  type: "cash_on_delivery" | "contact_seller" | "online_payment";
  title: string;
  description: string;
  icon: React.ReactNode;
  available: boolean;
}

export default function CheckoutPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { user } = useAppSelector((state) => state.authSlice);
  const addresses = useAppSelector(
    (state: RootState) => state.addressSlice.addresses
  );
  const currentOrder = useAppSelector(
    (state: RootState) => state.orderSlice.currentOrder
  );
  const orders = useAppSelector((state: RootState) => state.orderSlice.orders);
  // State
  const [selectedAddress, setSelectedAddress] = useState<number | null>(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<
    string | null
  >(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [orderNotes, setOrderNotes] = useState("");
  const [editingAddressId, setEditingAddressId] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const toast = useToast();
  const cart = useAppSelector((state: RootState) => state.cartSlice.items);
  const [showConfirmPopup, setShowConfirmPopup] = useState(false);
  const [products, setProducts] = useState<any[]>([]);
  const [settings, setSettings] = useState<any>(null);
  // Find the selected address object
  const selectedAddressObj = addresses.find(
    (addr: any) => addr.id === selectedAddress
  );

  // Form state
  const [newAddress, setNewAddress] = useState<Omit<Address, "id">>({
    type: "home",
    first_name: "",
    last_name: "",
    phone: "",
    email: "",
    address_line_one: "",
    address_line_two: "",
    city: "",
    province: "",
    postal_code: "",
  });

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await getProducts();

        setProducts(response);
      } catch (error) {
        console.error("Error fetching products:", error);
      }
    };
    fetchProducts();
  }, []);

  const fetchSettings = useCallback(async () => {
    try {
      const settingsData = await getSiteSettings();
      setSettings(settingsData);
    } catch (error) {
      console.error("Error fetching settings:", error);
    } finally {
      // setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, []);
  // Payment methods
  const paymentMethods: PaymentMethod[] = [
    {
      id: "cash_on_delivery",
      type: "cash_on_delivery",
      title: "Cash on Delivery",
      description: "Pay when your order is delivered to your doorstep",
      icon: <Truck className="w-6 h-6" />,
      available: true,
    },
    {
      id: "online_payment",
      type: "online_payment",
      title: "Online Payment",
      description: "Credit/Debit Card, Mobile Banking (Coming Soon)",
      icon: <CreditCard className="w-6 h-6" />,
      available: false,
    },
  ];

  // Set default address on load
  useEffect(() => {
    if (addAddress.length > 0) {
      setSelectedAddress(addresses[0].id);
    }

    console.log("addresses", addresses);
  }, [addresses]);

  useEffect(() => {
    if (!user) {
      router.push("/");
    }
  }, [user]);

  const formatPrice = (price: number) => {
    return `Rs. ${price.toLocaleString()}`;
  };

  const validatePhone = (phone: string): boolean => {
    // Sri Lankan phone number formats:
    // Landline: 0XX XXX XXXX or +94 XX XXX XXXX
    // Mobile: 0XX XXX XXXX or +94 XX XXX XXXX (where XX is 70-77, 78, 71, 76, 75, etc.)
    const phoneRegex =
      /^(\+94|0)(7[0-9]|7[0-9]|8[1-9]|1[0-9]|2[0-9]|3[0-9]|4[0-9]|5[0-9]|6[0-9]|9[0-9])[0-9]{7}$/;
    return phoneRegex.test(phone.replace(/\s/g, ""));
  };

  const handleAddAddress = async () => {
    if (
      !newAddress.first_name ||
      !newAddress.last_name ||
      !newAddress.address_line_one ||
      !newAddress.city ||
      !newAddress.phone
    ) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (!validatePhone(newAddress.phone)) {
      toast.error("Please enter a valid phone number");
      return;
    }

    setIsLoading(true);

    try {
      const addressData: any = {
        ...newAddress,
        uid: user?.id,
        created_at: Date.now().toString(),
      };

      console.log("address data", addressData);
      const res = await addNewAddress(addressData);

      const address = await getAddressesById(user?.id || 0);

      dispatch(setAddresses(address));

      setSelectedAddress(addressData.id);
      setShowAddressForm(false);
      toast.success("Address added successfully");

      // Reset form
      setNewAddress({
        type: "home",
        first_name: "",
        last_name: "",
        phone: "",
        email: "",
        address_line_one: "",
        address_line_two: "",
        city: "",
        province: "",
        postal_code: "",
      });
    } catch (error) {
      toast.error("Failed to add address");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditAddress = (address: Address) => {
    setEditingAddressId(address.id);
    setNewAddress({
      type: address.type,
      first_name: address.first_name,
      last_name: address.last_name,
      phone: address.phone,
      email: address.email || "",
      address_line_one: address.address_line_one,
      address_line_two: address.address_line_two || "",
      city: address.city,
      province: address.province,
      postal_code: address.postal_code,
    });
  };

  const handleUpdateAddress = async () => {
    if (
      !newAddress.first_name ||
      !newAddress.last_name ||
      !newAddress.address_line_one ||
      !newAddress.city ||
      !newAddress.phone
    ) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsLoading(true);

    try {
      const addressData = {
        type: newAddress.type,
        first_name: newAddress.first_name,
        last_name: newAddress.last_name,
        phone: newAddress.phone,
        email: newAddress.email,
        address_line_one: newAddress.address_line_one,
        address_line_two: newAddress.address_line_two,
        city: newAddress.city,
        province: newAddress.province,
        postal_code: newAddress.postal_code,
      };

      await updateAddresses("id", editingAddressId, addressData);

      // Update Redux store
      dispatch(
        updateAddress({
          id: editingAddressId,
          ...addressData,
          first_name: newAddress.first_name,
          last_name: newAddress.last_name,
          address_line_one: newAddress.address_line_one,
          address_line_two: newAddress.address_line_two,
          postal_code: newAddress.postal_code,
        })
      );

      console.log("address data", {
        id: editingAddressId,
        ...addressData,
        first_name: newAddress.first_name,
        last_name: newAddress.last_name,
        address_line_one: newAddress.address_line_one,
        address_line_two: newAddress.address_line_two,
        postal_code: newAddress.postal_code,
      });

      setEditingAddressId(null);
      toast.success("Address updated successfully");

      // Reset form
      setNewAddress({
        type: "home",
        first_name: "",
        last_name: "",
        phone: "",
        email: "",
        address_line_one: "",
        address_line_two: "",
        city: "",
        province: "",
        postal_code: "",
      });
    } catch (error) {
      toast.error("Failed to update address");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteAddress = async (addressId: any) => {
    if (window.confirm("Are you sure you want to delete this address?")) {
      setIsLoading(true);

      try {
        await deleteAddress("id", addressId);

        // Update Redux store
        dispatch(removeAddress(addressId));

        // If deleted address was selected, select another one
        if (selectedAddress === addressId) {
          const otherAddress: any = addresses.find(
            (addr) => addr.id !== addressId
          );
          if (otherAddress) {
            setSelectedAddress(otherAddress.id);
          } else {
            setSelectedAddress(null);
          }
        }

        toast.success("Address deleted successfully");
      } catch (error) {
        toast.error("Failed to delete address");
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  // const handleSetDefaultAddress = async (addressId: any) => {
  //   setIsLoading(true);

  //   try {
  //     // Update in database
  //     await updateAddresses("id", addressId, { is_selected: true });

  //     // Update all other addresses to not default
  //     const otherAddresses = addresses.filter(
  //       (addr: any) => addr.id !== addressId
  //     );
  //     for (const addr of otherAddresses) {
  //       await updateAddresses("id", addr.id, { is_selected: false });
  //     }

  //     // Update Redux store
  //     dispatch(selectAddress(addressId));

  //     setSelectedAddress(addressId);
  //     toast.success("Default address updated successfully");
  //   } catch (error) {
  //     toast.error("Failed to set default address");
  //     console.error(error);
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };

  const handlePlaceOrder = async () => {
    if (!selectedAddress || !selectedPaymentMethod) {
      return;
    }

    setIsPlacingOrder(true);

    try {
      // console.log("currentOrder", orders);

      // Simulate API call
      // dispatch(
      //   updateOrder({
      //     ...currentOrder,
      //     id: currentOrder?.id || `order-${Date.now()}`,
      //     status: "Pending",
      //     address: selectedAddress,
      //     payment_method: selectedPaymentMethod,
      //     order_notes: orderNotes,
      //   })
      // );

      console.log("order data", currentOrder);

      const saveOrder: any = {
        ...currentOrder,
        id: currentOrder?.id || `order-${Date.now()}`,
        status: [
          {
            value: "Pending",
            date: new Date().toISOString(),
          },
        ],
        address: selectedAddress,
        payment_method: selectedPaymentMethod,
        order_notes: orderNotes,
      };

      // dispatch(addOrder(saveOrder));

      const res = await addNewOrder(saveOrder);

      currentOrder?.ordered_products?.forEach(async (product: any) => {
        await addNewOrderedProduct({
          order_id: saveOrder.id,
          product_id: product.id,
          quantity: product.quantity,
          name: product.name,
          price: product.price,
          category: product.category,
          total: product.price * product.quantity,
          created_at: new Date().toISOString(),
        });
      });

      const isCartOrder = localStorage.getItem("cartOrder");

      console.log("isCartOrder", isCartOrder);

      if (isCartOrder === "true") {
        currentOrder?.ordered_products?.forEach(async (product: any) => {
          const isAdded = cart?.find((item: any) => item.id === product.id);
          let qty = 0;
          if (isAdded) {
            qty = 0;
          }

          try {
            // if (cart.length !== 0) {
            //   const filteredCart = cart.filter(
            //     (item: any) => item.id !== product.id
            //   );
            //   const setCart = {
            //     uid: user.id,
            //     products: [
            //       ...(filteredCart ?? []),
            //       {
            //         id: product.id,
            //         quantity: isAdded ? qty : 1,
            //       },
            //     ],
            //   };
            //   await updateCart("uid", user.id, setCart);
            // } else {
            //   const setCart = {
            //     uid: user.id,
            //     products: [
            //       ...(cart ?? []),
            //       {
            //         id: product.id,
            //         quantity: isAdded ? qty : 1,
            //       },
            //     ],
            //   };
            //   await addCart(setCart);
            // }

            const oldStock = products.find(
              (item: any) => item.id === product.id
            )?.stock_qty;

            // console.log("oldStock", oldStock);
            // console.log("product.quantity", product.quantity);

            const newStock = oldStock - product.quantity;
            await updateProductStock(product.id, newStock);

            if (isAdded) {
              dispatch(
                updateCartItemQuantity({ id: product.id, quantity: qty })
              );
            } else {
              dispatch(
                addToCart({
                  id: product.id,
                  quantity: 1,
                })
              );
            }
          } catch (error) {
            console.error("Error remove product to cart:", error);
          }
        });
      }

      if (isCartOrder === "false") {
        currentOrder?.ordered_products?.forEach(async (product: any) => {
          const isAdded = cart?.find((item: any) => item.id === product.id);
          let qty = 0;
          if (isAdded) {
            qty = 0;
          }

          try {
            // if (cart.length !== 0) {
            //   const filteredCart = cart.filter(
            //     (item: any) => item.id !== product.id
            //   );
            //   const setCart = {
            //     uid: user.id,
            //     products: [
            //       ...(filteredCart ?? []),
            //       {
            //         id: product.id,
            //         quantity: isAdded ? qty : 1,
            //       },
            //     ],
            //   };
            //   await updateCart("uid", user.id, setCart);
            // } else {
            //   const setCart = {
            //     uid: user.id,
            //     products: [
            //       ...(cart ?? []),
            //       {
            //         id: product.id,
            //         quantity: isAdded ? qty : 1,
            //       },
            //     ],
            //   };
            //   await addCart(setCart);
            // }

            const oldStock = products.find(
              (item: any) => item.id === product.id
            )?.stock_qty;

            console.log("oldStock", oldStock);
            console.log("product.quantity", product.quantity);

            const newStock = oldStock - product.quantity;
            await updateProductStock(product.id, newStock);
          } catch (error) {
            console.error("Error update product Stock:", error);
          }
        });
      }

      // Redirect to order confirmation
      localStorage.setItem("track-order-id", saveOrder.id);
      router.push("/track-order");
    } catch (error) {
      console.error("Error placing order:", error);
    } finally {
      setIsPlacingOrder(false);
      localStorage.setItem("cartOrder", "false");
      dispatch(setCurrentOrder(null));
    }
  };

  const cancelEdit = () => {
    setEditingAddressId(null);
    setNewAddress({
      type: "home",
      first_name: "",
      last_name: "",
      phone: "",
      email: "",
      address_line_one: "",
      address_line_two: "",
      city: "",
      province: "",
      postal_code: "",
    });
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="glossy-card rounded-lg p-8 text-center">
          <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Please Login
          </h2>
          <p className="text-gray-600 mb-6">
            You need to login to proceed with checkout
          </p>
          <Button
            onClick={() => router.push("/login")}
            className="glossy-button"
          >
            Login to Continue
          </Button>
        </div>
      </div>
    );
  }

  if (currentOrder?.ordered_products?.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="glossy-card rounded-lg p-8 text-center">
          <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Your Cart is Empty
          </h2>
          <p className="text-gray-600 mb-6">
            Add some products to your cart to proceed with checkout
          </p>
          <Link href="/">
            <Button className="glossy-button">Continue Shopping</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <ConfirmOrderPopup
        isOpen={showConfirmPopup}
        onClose={() => setShowConfirmPopup(false)}
        onConfirm={async () => {
          await handlePlaceOrder();
          setShowConfirmPopup(false);
        }}
        selectedAddress={selectedAddressObj}
        selectedPaymentMethod={selectedPaymentMethod}
        orderItems={currentOrder?.ordered_products || []}
        orderTotal={currentOrder?.total || 0}
        deliveryFee={currentOrder?.delivery_fee || 0}
        orderNotes={orderNotes}
        isLoading={isPlacingOrder}
        free_shipping_amount={(settings && settings.free_shipping_amount) || 0}
      />
      {/* Header */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                onClick={() => router.back()}
                className="flex items-center space-x-2"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>Back</span>
              </Button>
              <h1 className="text-2xl font-bold text-gray-900 font-heading">
                Checkout
              </h1>
            </div>
            <div className="flex items-center space-x-2">
              <Shield className="w-5 h-5 text-green-500" />
              <span className="text-sm text-gray-600">Secure Checkout</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Checkout Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Delivery Address */}
            <div className="glossy-card rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900 font-heading flex items-center">
                  <MapPin className="w-6 h-6 mr-2 text-blue-600" />
                  Delivery Address
                </h2>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setShowAddressForm(true);
                    setEditingAddressId(null);
                  }}
                  className="flex items-center space-x-1"
                  disabled={isLoading}
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Address</span>
                </Button>
              </div>

              {/* Address Selection */}
              <div className="space-y-3">
                {addresses.map((address: any) => (
                  <div
                    key={address.id}
                    className={`border rounded-lg p-4 transition-all ${
                      selectedAddress === address.id
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:border-blue-300"
                    }`}
                    onClick={() => !isLoading && setSelectedAddress(address.id)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <span className="font-semibold text-gray-900">
                            {address.first_name} {address.last_name}
                          </span>
                          <Badge
                            variant={
                              address.type === "home" ? "default" : "secondary"
                            }
                          >
                            {address.type.charAt(0).toUpperCase() +
                              address.type.slice(1)}
                          </Badge>
                          {address.isDefault && (
                            <Badge
                              variant="outline"
                              className="text-green-600 border-green-600"
                            >
                              Default
                            </Badge>
                          )}
                        </div>
                        <p className="text-gray-600 text-sm mb-1">
                          {address.address_line_one}
                          {address.addressLine2 &&
                            `, ${address.address_line_two}`}
                        </p>
                        <p className="text-gray-600 text-sm mb-1">
                          {address.city}, {address.province}{" "}
                          {address.postal_code}
                        </p>
                        <p className="text-gray-600 text-sm">
                          Phone: {address.phone}
                        </p>
                        {address.email && (
                          <p className="text-gray-600 text-sm">
                            Email: {address.email}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center space-x-2">
                        {selectedAddress === address.id && (
                          <CheckCircle className="w-5 h-5 text-blue-600" />
                        )}
                        <div className="flex flex-col space-y-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditAddress(address);
                            }}
                            disabled={isLoading}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteAddress(address.id);
                            }}
                            disabled={isLoading}
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                          {/* {!address.isDefault && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSetDefaultAddress(address.id);
                              }}
                              disabled={isLoading}
                            >
                              <CheckCircle className="w-4 h-4 text-green-500" />
                            </Button>
                          )} */}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add/Edit Address Form */}
              {(showAddressForm || editingAddressId) && (
                <div className="mt-6 p-4 border rounded-lg bg-gray-50">
                  <div className="flex flex-row justify-between items-center">
                    <h3 className="font-semibold text-gray-900 mb-4">
                      {editingAddressId ? "Edit Address" : "Add New Address"}
                    </h3>
                    <button
                      type="button"
                      onClick={
                        editingAddressId
                          ? cancelEdit
                          : () => setShowAddressForm(false)
                      }
                      disabled={isLoading}
                    >
                      <X className="w-6 h-6 mr-2" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="First Name *"
                      value={newAddress.first_name}
                      onChange={(e) =>
                        setNewAddress((prev) => ({
                          ...prev,
                          first_name: e.target.value,
                        }))
                      }
                      className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      disabled={isLoading}
                    />
                    <input
                      type="text"
                      placeholder="Last Name *"
                      value={newAddress.last_name}
                      onChange={(e) =>
                        setNewAddress((prev) => ({
                          ...prev,
                          last_name: e.target.value,
                        }))
                      }
                      className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      disabled={isLoading}
                    />
                    <input
                      type="tel"
                      placeholder="Phone Number *"
                      value={newAddress.phone}
                      onChange={(e) =>
                        setNewAddress((prev) => ({
                          ...prev,
                          phone: e.target.value,
                        }))
                      }
                      className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      disabled={isLoading}
                    />
                    <input
                      type="email"
                      placeholder="Email Address"
                      value={newAddress.email}
                      onChange={(e) =>
                        setNewAddress((prev) => ({
                          ...prev,
                          email: e.target.value,
                        }))
                      }
                      className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      disabled={isLoading}
                    />
                    <input
                      type="text"
                      placeholder="Address Line 1 *"
                      value={newAddress.address_line_one}
                      onChange={(e) =>
                        setNewAddress((prev) => ({
                          ...prev,
                          address_line_one: e.target.value,
                        }))
                      }
                      className="md:col-span-2 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      disabled={isLoading}
                    />
                    <input
                      type="text"
                      placeholder="Address Line 2 (Optional)"
                      value={newAddress.address_line_two}
                      onChange={(e) =>
                        setNewAddress((prev) => ({
                          ...prev,
                          address_line_two: e.target.value,
                        }))
                      }
                      className="md:col-span-2 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      disabled={isLoading}
                    />
                    <input
                      type="text"
                      placeholder="City *"
                      value={newAddress.city}
                      onChange={(e) =>
                        setNewAddress((prev) => ({
                          ...prev,
                          city: e.target.value,
                        }))
                      }
                      className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      disabled={isLoading}
                    />
                    <input
                      type="text"
                      placeholder="Province"
                      value={newAddress.province}
                      onChange={(e) =>
                        setNewAddress((prev) => ({
                          ...prev,
                          province: e.target.value,
                        }))
                      }
                      className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      disabled={isLoading}
                    />
                    <input
                      type="text"
                      placeholder="Postal Code"
                      value={newAddress.postal_code}
                      onChange={(e) =>
                        setNewAddress((prev) => ({
                          ...prev,
                          postal_code: e.target.value,
                        }))
                      }
                      className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      disabled={isLoading}
                    />
                    <select
                      value={newAddress.type}
                      onChange={(e) =>
                        setNewAddress((prev) => ({
                          ...prev,
                          type: e.target.value as Address["type"],
                        }))
                      }
                      className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      disabled={isLoading}
                    >
                      <option value="home">Home</option>
                      <option value="work">Work</option>
                      <option value="other">Other</option>
                    </select>
                    {/* <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="defaultAddress"
                        checked={newAddress.is_default}
                        onChange={(e) =>
                          setNewAddress((prev) => ({
                            ...prev,
                            isDefault: e.target.checked,
                          }))
                        }
                        className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                        disabled={isLoading}
                      />
                      <label
                        htmlFor="defaultAddress"
                        className="text-sm text-gray-700"
                      >
                        Set as default address
                      </label>
                    </div> */}
                  </div>
                  <div className="flex items-center space-x-4 mt-4">
                    <Button
                      onClick={
                        editingAddressId
                          ? handleUpdateAddress
                          : handleAddAddress
                      }
                      className="glossy-button"
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <div className="flex items-center space-x-2">
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>
                            {editingAddressId ? "Updating..." : "Adding..."}
                          </span>
                        </div>
                      ) : (
                        <>
                          <Save className="w-4 h-4 mr-2" />
                          {editingAddressId ? "Update Address" : "Add Address"}
                        </>
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={
                        editingAddressId
                          ? cancelEdit
                          : () => setShowAddressForm(false)
                      }
                      disabled={isLoading}
                    >
                      <X className="w-4 h-4 mr-2" />
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Payment Method */}
            <div className="glossy-card rounded-lg p-6">
              <h2 className="text-xl font-bold text-gray-900 font-heading flex items-center mb-4">
                <CreditCard className="w-6 h-6 mr-2 text-blue-600" />
                Payment Method
              </h2>

              <div className="space-y-3">
                {paymentMethods.map((method) => (
                  <div
                    key={method.id}
                    className={`border rounded-lg p-4 transition-all ${
                      !method.available
                        ? "border-gray-200 bg-gray-50 opacity-60 cursor-not-allowed"
                        : selectedPaymentMethod === method.id
                        ? "border-blue-500 bg-blue-50 cursor-pointer"
                        : "border-gray-200 hover:border-blue-300 cursor-pointer"
                    }`}
                    onClick={() =>
                      method.available && setSelectedPaymentMethod(method.id)
                    }
                  >
                    <div className="flex items-center space-x-3">
                      <div
                        className={`flex items-center justify-center w-12 h-12 rounded-lg ${
                          method.available ? "bg-white" : "bg-gray-100"
                        }`}
                      >
                        <div
                          className={
                            method.available ? "text-blue-600" : "text-gray-400"
                          }
                        >
                          {method.icon}
                        </div>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <h3 className="font-semibold text-gray-900">
                            {method.title}
                          </h3>
                          {!method.available && (
                            <Badge variant="secondary">Coming Soon</Badge>
                          )}
                          {method.available &&
                            selectedPaymentMethod === method.id && (
                              <CheckCircle className="w-5 h-5 text-blue-600" />
                            )}
                        </div>
                        <p className="text-sm text-gray-600">
                          {method.description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Special Instructions */}
              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Order Notes (Optional)
                </label>
                <textarea
                  rows={3}
                  placeholder="Any special instructions for your order..."
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="space-y-6">
            {/* Cart Items */}
            <div className="glossy-card rounded-lg p-6">
              <h2 className="text-xl font-bold text-gray-900 font-heading mb-4">
                Order Summary ({currentOrder?.ordered_products?.length} item
                {currentOrder?.ordered_products &&
                currentOrder?.ordered_products?.length > 1
                  ? "s"
                  : ""}
                )
              </h2>

              <div className="space-y-4 mb-6">
                {currentOrder?.ordered_products?.map((item: any) => (
                  <div
                    key={item.id}
                    className="flex items-center space-x-3 py-3 border-b"
                  >
                    <img
                      src={item.images[0]?.url || "/api/placeholder/60/60"}
                      alt={item.name}
                      className="w-10 h-10 object-cover rounded-md"
                    />
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 text-sm line-clamp-2">
                        {item.name}
                      </h4>
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-sm font-semibold text-blue-600">
                          {formatPrice(
                            item.is_offer && item.offer_price
                              ? item.offer_price
                              : item.is_special &&
                                item.special_end_time > Date.now()
                              ? item.special_price
                              : item.price
                          )}
                        </span>
                        <span className="text-sm text-gray-600">
                          Qty: {item.quantity}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Price Breakdown */}
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal:</span>
                  <span>{formatPrice(currentOrder?.sub_total || 0)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Delivery Fee:</span>
                  <span
                    className={
                      currentOrder?.delivery_fee === 0
                        ? "text-green-600 font-semibold"
                        : ""
                    }
                  >
                    {currentOrder?.delivery_fee === 0
                      ? "FREE"
                      : formatPrice(currentOrder?.delivery_fee || 0)}
                  </span>
                </div>
                {currentOrder?.delivery_fee === 0 && (
                  <div className="text-xs text-green-600">
                    🎉 Free delivery for orders over Rs.{" "}
                    {settings && settings.free_shipping_amount.toLocaleString()}
                  </div>
                )}
                <div className="border-t pt-3 flex justify-between text-lg font-bold text-gray-900">
                  <span>Total:</span>
                  <span className="text-blue-600">
                    {formatPrice(Number(currentOrder?.total) || 0)}
                  </span>
                </div>
              </div>

              {/* Place Order Button */}
              <Button
                onClick={() => setShowConfirmPopup(true)}
                disabled={
                  !selectedAddress ||
                  !selectedPaymentMethod ||
                  isPlacingOrder ||
                  isLoading
                }
                className="w-full glossy-button text-lg py-3"
              >
                {isPlacingOrder ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Placing Order...</span>
                  </div>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5 mr-2" />
                    Confirm Order
                  </>
                )}
              </Button>

              {/* Validation Messages */}
              {!selectedAddress && (
                <div className="flex items-center space-x-2 mt-3 text-red-600 text-sm">
                  <AlertCircle className="w-4 h-4" />
                  <span>Please select a delivery address</span>
                </div>
              )}
              {!selectedPaymentMethod && (
                <div className="flex items-center space-x-2 mt-3 text-red-600 text-sm">
                  <AlertCircle className="w-4 h-4" />
                  <span>Please select a payment method</span>
                </div>
              )}
            </div>

            {/* Delivery Info */}
            <div className="glossy-card rounded-lg p-6">
              <h3 className="font-bold text-gray-900 mb-3 flex items-center">
                <Clock className="w-5 h-5 mr-2 text-green-600" />
                Delivery Information
              </h3>
              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex justify-between">
                  <span>Estimated Delivery:</span>
                  <span className="font-semibold text-gray-900">
                    2-3 Business Days
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Area:</span>
                  <span className="font-semibold text-gray-900">
                    Island Wide
                  </span>
                </div>
                <div className="text-xs pt-2 border-t">
                  * Delivery times may vary based on location and product
                  availability
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
