"use client";
import { useState, useEffect, ChangeEvent } from "react";
import {
  User,
  Package,
  Heart,
  Settings,
  MapPin,
  CreditCard,
  Camera,
  Edit3,
  Check,
  X,
  ChevronRight,
  Phone,
  Mail,
  Calendar,
  Shield,
  Eye,
  EyeOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppSelector } from "@/store/hooks";
import { toast } from "sonner";
import { getOrdersById } from "@/lib/api/orders/route";
import { getUserById } from "@/lib/api/users/route";
import { updateUser } from "@/lib/api/profile/route";
import supabase from "@/lib/supabaseClient";
import Link from "next/dist/client/link";
import { useRouter } from "next/navigation";

interface Order {
  id: string;
  created_at: string;
  status: {
    value: string;
    date?: string;
  }[];
  total: number;
  delivery_fee: number;
  delivery_type: string;
  payment_method: string;
  ordered_products: any[];
}

interface UserProfile {
  uid: string;
  email: string;
  phone: string;
  first_name: string;
  last_name: string;
  profile_image: any;
  dob: string | null;
}

export default function AccountPage() {
  const user = useAppSelector((state) => state.authSlice.user);
  const [activeSection, setActiveSection] = useState("profile");
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false,
  });
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    dob: "",
    profile_image: "",
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    if (user) {
      fetchProfile();
      fetchOrders();
    }
  }, [user]);

  const fetchProfile = async () => {
    try {
      const data = await getUserById(user?.id);
      console.log("user id", user.id);
      console.log("data", data);

      setProfile(data);
      setFormData({
        first_name: data.first_name || "",
        last_name: data.last_name || "",
        email: data.email || "",
        phone: data.phone || "",
        dob: data.dob || "",
        profile_image: data.profile_image || null,
      });
    } catch (error) {
      toast.error("Error fetching profile");
    }
  };

  const getLatestStatus = (statusArray: any) => {
    if (!statusArray) return "Unknown";

    // Handle both array and object formats
    let statuses = [];

    if (Array.isArray(statusArray)) {
      statuses = statusArray;
    } else if (typeof statusArray === "object" && statusArray !== null) {
      // If it's a single status object, wrap it in an array
      statuses = [statusArray];
    } else {
      return "Unknown";
    }

    if (statuses.length === 0) return "Unknown";

    // Sort by date to get the latest status
    const sortedStatus = [...statuses].sort((a, b) => {
      const dateA = a.date ? new Date(a.date).getTime() : 0;
      const dateB = b.date ? new Date(b.date).getTime() : 0;
      return dateB - dateA;
    });

    return sortedStatus[0].value || "Unknown";
  };

  const fetchOrders = async () => {
    try {
      const response = await getOrdersById(user?.id || "");
      setOrders(response);
    } catch (error) {
      toast.error("Error fetching orders");
    }
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await updateUser(user?.id, formData);
      fetchProfile();
      setIsEditing(false);
      toast.success("Profile updated successfully");
    } catch (error) {
      toast.error("Error updating profile");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !passwordData.currentPassword ||
      !passwordData.newPassword ||
      !passwordData.confirmPassword
    ) {
      toast.error("Please fill in all the required fields.");
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error("New passwords do not match!");
      return;
    }

    if (passwordData.newPassword.length < 6) {
      toast.error("Password must be at least 6 characters long.");
      return;
    }

    setIsLoading(true);

    try {
      const { data: signInData, error: signInError } =
        await supabase.auth.signInWithPassword({
          email: user?.email,
          password: passwordData.currentPassword,
        });

      if (signInError) {
        toast.error("Current password is incorrect.");
        setIsLoading(false);
        return;
      }

      const { data, error } = await supabase.auth.updateUser({
        password: passwordData.newPassword,
      });

      if (error) {
        toast.error(error.message);
        setIsLoading(false);
        return;
      }

      toast.success("Password changed successfully!");
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      console.error("Error changing password:", error);
      toast.error("Something went wrong while changing password.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageUpload = async (
    e: ChangeEvent<HTMLInputElement>
  ): Promise<void> => {
    if (!e.target.files || e.target.files.length === 0) return;

    const file = e.target.files[0];

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB");
      return;
    }

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    try {
      const url = await uploadImage(file);

      if (url) {
        await updateUser(user?.id, {
          ...formData,
          profile_image: url,
        });
        fetchProfile();
        toast.success("Profile picture updated successfully");
      }
    } catch (error) {
      console.error("Error uploading image:", error);
      toast.error("Error uploading image");
    }
  };

  async function uploadImage(file: File) {
    const fileName = `${Date.now()}_${file.name}`;

    const { error } = await supabase.storage
      .from("profiles")
      .upload(`${user?.id}/${fileName}`, file, {
        upsert: true,
        contentType: file.type,
      });

    if (error) {
      console.error("Upload error:", error.message);
      return null;
    }

    const { data: urlData } = supabase.storage
      .from(`profiles/${user?.id}`)
      .getPublicUrl(fileName);

    return urlData.publicUrl;
  }

  const getOrderStatusColor = (statusData: any) => {
    const status = getLatestStatus(statusData);

    switch (status) {
      case "Delivered":
        return "bg-green-100 text-green-800 border-green-200";
      case "Shipped":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "Processing":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "Cancelled":
        return "bg-red-100 text-red-800 border-red-200";
      case "Pending":
        return "bg-orange-100 text-orange-800 border-orange-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-LK", {
      style: "currency",
      currency: "LKR",
    }).format(amount);
  };

  const sidebarItems = [
    { id: "profile", label: "Profile", icon: User },
    { id: "orders", label: "Orders", icon: Package },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Mobile Header */}
      <div className="lg:hidden bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="px-4 py-4">
          <div className="flex items-center space-x-3">
            <div className="relative w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              {profile?.profile_image ? (
                <img
                  src={profile.profile_image}
                  alt="Profile"
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <User className="w-5 h-5 text-white" />
              )}
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">
                {profile
                  ? `${profile.first_name} ${profile.last_name}`
                  : "My Account"}
              </h1>
              <p className="text-sm text-gray-600">{user?.email}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 lg:py-8">
        <div className="max-w-7xl mx-auto">
          {/* Desktop Header */}
          <div className="hidden lg:block mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold text-gray-900 mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  My Account
                </h1>
                <p className="text-gray-600 text-lg">
                  Manage your profile, orders, and preferences
                </p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <p className="text-sm text-gray-600">Welcome back,</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {profile
                      ? `${profile.first_name} ${profile.last_name}`
                      : "Loading..."}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 lg:gap-8">
            {/* Mobile Navigation */}
            <div className="lg:hidden">
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
                  {sidebarItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setActiveSection(item.id)}
                      className={`flex items-center justify-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-all flex-1 ${
                        activeSection === item.id
                          ? "bg-white text-blue-600 shadow-sm"
                          : "text-gray-600 hover:text-gray-900"
                      }`}
                    >
                      <item.icon className="w-4 h-4" />
                      <span className="hidden sm:block">{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Desktop Sidebar */}
            <div className="hidden lg:block lg:col-span-1">
              <div className="sticky top-6">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="p-6 bg-gradient-to-br from-blue-50 to-purple-50">
                    <div className="text-center">
                      <div className="relative w-24 h-24 mx-auto mb-4">
                        <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
                          {profile?.profile_image ? (
                            <img
                              src={profile.profile_image}
                              alt="Profile"
                              className="w-full h-full rounded-full object-cover"
                            />
                          ) : (
                            <User className="w-12 h-12 text-white" />
                          )}
                        </div>
                        <label
                          htmlFor="profile-picture-desktop"
                          className="absolute bottom-0 right-0 bg-white text-blue-600 p-2 rounded-full cursor-pointer shadow-lg hover:shadow-xl transition-shadow border-2 border-blue-100"
                        >
                          <Camera className="w-4 h-4" />
                          <input
                            id="profile-picture-desktop"
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleImageUpload}
                          />
                        </label>
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 mb-1">
                        {profile
                          ? `${profile.first_name} ${profile.last_name}`
                          : "Loading..."}
                      </h3>
                      <p className="text-sm text-gray-600 mb-4">
                        {user?.email}
                      </p>
                    </div>
                  </div>

                  <nav className="p-2">
                    {sidebarItems.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => setActiveSection(item.id)}
                        className={`flex items-center space-x-3 px-4 py-3 w-full text-left rounded-xl transition-all mb-1 group ${
                          activeSection === item.id
                            ? "text-blue-600 bg-blue-50 border border-blue-100"
                            : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                        }`}
                      >
                        <item.icon className="w-5 h-5" />
                        <span className="font-medium flex-1">{item.label}</span>
                        <ChevronRight
                          className={`w-4 h-4 transition-transform ${
                            activeSection === item.id
                              ? "text-blue-600"
                              : "text-gray-400 group-hover:text-gray-600"
                          }`}
                        />
                      </button>
                    ))}
                  </nav>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-4">
              {/* Profile Section */}
              {activeSection === "profile" && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="p-6 lg:p-8 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-purple-50">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div>
                        <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">
                          Profile Information
                        </h2>
                        <p className="text-gray-600">
                          Keep your personal information up to date
                        </p>
                      </div>
                      {!isEditing ? (
                        <Button
                          onClick={() => setIsEditing(true)}
                          className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all rounded-xl px-6 py-2.5"
                        >
                          <Edit3 className="w-4 h-4 mr-2" />
                          Edit Profile
                        </Button>
                      ) : (
                        <div className="flex space-x-2">
                          <Button
                            onClick={() => {
                              setIsEditing(false);
                              setFormData({
                                first_name: profile?.first_name || "",
                                last_name: profile?.last_name || "",
                                email: profile?.email || "",
                                phone: profile?.phone || "",
                                dob: profile?.dob || "",
                                profile_image: profile?.profile_image || null,
                              });
                            }}
                            variant="outline"
                            className="rounded-xl border-gray-300 hover:bg-gray-50"
                          >
                            <X className="w-4 h-4 mr-2" />
                            Cancel
                          </Button>
                          <Button
                            type="submit"
                            form="profile-form"
                            disabled={isLoading}
                            className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-xl"
                          >
                            <Check className="w-4 h-4 mr-2" />
                            {isLoading ? "Saving..." : "Save Changes"}
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="p-6 lg:p-8">
                    {/* Mobile Profile Picture Upload */}
                    <div className="lg:hidden mb-6 text-center">
                      <div className="relative inline-block">
                        <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto">
                          {profile?.profile_image ? (
                            <img
                              src={profile.profile_image}
                              alt="Profile"
                              className="w-full h-full rounded-full object-cover"
                            />
                          ) : (
                            <User className="w-10 h-10 text-white" />
                          )}
                        </div>
                        <label
                          htmlFor="profile-picture-mobile"
                          className="absolute bottom-0 right-0 bg-white text-blue-600 p-1.5 rounded-full cursor-pointer shadow-lg border-2 border-blue-100"
                        >
                          <Camera className="w-3 h-3" />
                          <input
                            id="profile-picture-mobile"
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleImageUpload}
                          />
                        </label>
                      </div>
                    </div>

                    <form
                      id="profile-form"
                      onSubmit={handleProfileUpdate}
                      className="space-y-6"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div>
                          <label className="flex items-center text-sm font-semibold text-gray-700 mb-3">
                            <User className="w-4 h-4 mr-2 text-gray-500" />
                            First Name
                          </label>
                          <input
                            type="text"
                            value={formData.first_name}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                first_name: e.target.value,
                              })
                            }
                            className={`w-full px-4 py-3 border rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                              isEditing
                                ? "border-gray-300 bg-white"
                                : "border-gray-200 bg-gray-50 cursor-not-allowed"
                            }`}
                            disabled={!isEditing}
                            placeholder="Enter your first name"
                          />
                        </div>
                        <div>
                          <label className="flex items-center text-sm font-semibold text-gray-700 mb-3">
                            <User className="w-4 h-4 mr-2 text-gray-500" />
                            Last Name
                          </label>
                          <input
                            type="text"
                            value={formData.last_name}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                last_name: e.target.value,
                              })
                            }
                            className={`w-full px-4 py-3 border rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                              isEditing
                                ? "border-gray-300 bg-white"
                                : "border-gray-200 bg-gray-50 cursor-not-allowed"
                            }`}
                            disabled={!isEditing}
                            placeholder="Enter your last name"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="flex items-center text-sm font-semibold text-gray-700 mb-3">
                          <Mail className="w-4 h-4 mr-2 text-gray-500" />
                          Email Address
                        </label>
                        <input
                          type="email"
                          value={formData.email}
                          onChange={(e) =>
                            setFormData({ ...formData, email: e.target.value })
                          }
                          className={`w-full px-4 py-3 border rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                            isEditing
                              ? "border-gray-300 bg-white"
                              : "border-gray-200 bg-gray-50 cursor-not-allowed"
                          }`}
                          disabled={!isEditing}
                          placeholder="Enter your email address"
                        />
                      </div>

                      <div>
                        <label className="flex items-center text-sm font-semibold text-gray-700 mb-3">
                          <Phone className="w-4 h-4 mr-2 text-gray-500" />
                          Phone Number
                        </label>
                        <input
                          type="tel"
                          value={formData.phone}
                          onChange={(e) =>
                            setFormData({ ...formData, phone: e.target.value })
                          }
                          className={`w-full px-4 py-3 border rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                            isEditing
                              ? "border-gray-300 bg-white"
                              : "border-gray-200 bg-gray-50 cursor-not-allowed"
                          }`}
                          disabled={!isEditing}
                          placeholder="Enter your phone number"
                        />
                      </div>

                      <div>
                        <label className="flex items-center text-sm font-semibold text-gray-700 mb-3">
                          <Calendar className="w-4 h-4 mr-2 text-gray-500" />
                          Date of Birth
                        </label>
                        <input
                          type="date"
                          value={formData.dob}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              dob: e.target.value,
                            })
                          }
                          className={`w-full px-4 py-3 border rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                            isEditing
                              ? "border-gray-300 bg-white"
                              : "border-gray-200 bg-gray-50 cursor-not-allowed"
                          }`}
                          disabled={!isEditing}
                        />
                      </div>
                    </form>
                  </div>
                </div>
              )}

              {/* Orders Section */}
              {activeSection === "orders" && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="p-6 lg:p-8 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-purple-50">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">
                          Order History
                        </h2>
                        <p className="text-gray-600">
                          Track and manage your recent orders
                        </p>
                      </div>
                      <div className="hidden sm:flex items-center space-x-2 text-sm text-gray-600">
                        <Package className="w-4 h-4" />
                        <span>{orders.length} total orders</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 lg:p-8">
                    {orders.length === 0 ? (
                      <div className="text-center py-12">
                        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                          <Package className="w-10 h-10 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                          No orders yet
                        </h3>
                        <p className="text-gray-600 mb-6">
                          When you place an order, it will appear here.
                        </p>
                        <Button
                          className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white rounded-xl px-6"
                          onClick={() => router.push("/")}
                        >
                          Start Shopping
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-4 max-h-[600px] overflow-y-auto">
                        {orders.map((order) => {
                          const latestStatus = getLatestStatus(order.status);
                          return (
                            <div
                              key={order.id}
                              className="border border-gray-200 rounded-xl p-4 lg:p-6 hover:border-blue-200 hover:shadow-sm transition-all"
                            >
                              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
                                <div>
                                  <h3 className="font-bold text-gray-900 text-lg">
                                    Order #{order.id.slice(-8).toUpperCase()}
                                  </h3>
                                  <div className="flex items-center text-sm text-gray-600 mt-1">
                                    <Calendar className="w-4 h-4 mr-1" />
                                    Placed on {formatDate(order.created_at)}
                                  </div>
                                </div>
                                <div className="flex sm:flex-col sm:items-end items-center justify-between sm:justify-start gap-3">
                                  <div className="text-right">
                                    <div className="text-xl font-bold text-blue-600">
                                      {formatCurrency(
                                        order.total + (order.delivery_fee || 0)
                                      )}
                                    </div>
                                    <div className="text-sm text-gray-600">
                                      Total Amount
                                    </div>
                                  </div>
                                  <span
                                    className={`inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full border ${getOrderStatusColor(
                                      order.status
                                    )}`}
                                  >
                                    {getLatestStatus(order.status)}
                                  </span>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                                <div className="bg-gray-50 rounded-lg p-3">
                                  <div className="text-xs font-medium text-gray-600 uppercase tracking-wide mb-1">
                                    Delivery
                                  </div>
                                  <div className="text-sm font-semibold text-gray-900">
                                    {order.delivery_type}
                                  </div>
                                </div>
                                <div className="bg-gray-50 rounded-lg p-3">
                                  <div className="text-xs font-medium text-gray-600 uppercase tracking-wide mb-1">
                                    Payment
                                  </div>
                                  <div className="text-sm font-semibold text-gray-900">
                                    {order.payment_method}
                                  </div>
                                </div>
                                <div className="bg-gray-50 rounded-lg p-3">
                                  <div className="text-xs font-medium text-gray-600 uppercase tracking-wide mb-1">
                                    Items
                                  </div>
                                  <div className="text-sm font-semibold text-gray-900">
                                    {order.ordered_products?.length || 0}{" "}
                                    products
                                  </div>
                                </div>
                                <div className="bg-gray-50 rounded-lg p-3">
                                  <div className="text-xs font-medium text-gray-600 uppercase tracking-wide mb-1">
                                    Delivery Fee
                                  </div>
                                  <div className="text-sm font-semibold text-gray-900">
                                    {formatCurrency(order.delivery_fee || 0)}
                                  </div>
                                </div>
                              </div>

                              <Button
                                onClick={() => {
                                  localStorage.setItem(
                                    "track-order-id",
                                    order.id
                                  );
                                  router.push("/track-order");
                                }}
                                variant="outline"
                                className="w-full sm:w-auto rounded-xl border-blue-200 text-blue-600 hover:bg-blue-50 hover:border-blue-300"
                              >
                                <MapPin className="w-4 h-4 mr-2" />
                                {getLatestStatus(order.status) === "Delivered"
                                  ? "View Order"
                                  : "Track Order"}
                              </Button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Settings Section */}
              {activeSection === "settings" && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="p-6 lg:p-8 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-purple-50">
                    <div>
                      <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">
                        Account Settings
                      </h2>
                      <p className="text-gray-600">
                        Manage your account security and preferences
                      </p>
                    </div>
                  </div>

                  <div className="p-6 lg:p-8">
                    <div className="max-w-md mx-auto lg:mx-0">
                      <div className="mb-8">
                        <div className="flex items-center space-x-3 mb-6">
                          <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center">
                            <Shield className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <h3 className="text-xl font-bold text-gray-900">
                              Change Password
                            </h3>
                            <p className="text-sm text-gray-600">
                              Keep your account secure with a strong password
                            </p>
                          </div>
                        </div>

                        <form
                          onSubmit={handlePasswordChange}
                          className="space-y-6"
                        >
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-3">
                              Current Password
                            </label>
                            <div className="relative">
                              <input
                                type={
                                  showPassword.current ? "text" : "password"
                                }
                                value={passwordData.currentPassword}
                                onChange={(e) =>
                                  setPasswordData({
                                    ...passwordData,
                                    currentPassword: e.target.value,
                                  })
                                }
                                className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                placeholder="Enter your current password"
                                required
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setShowPassword({
                                    ...showPassword,
                                    current: !showPassword.current,
                                  })
                                }
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
                              >
                                {showPassword.current ? (
                                  <EyeOff className="w-5 h-5" />
                                ) : (
                                  <Eye className="w-5 h-5" />
                                )}
                              </button>
                            </div>
                          </div>

                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-3">
                              New Password
                            </label>
                            <div className="relative">
                              <input
                                type={showPassword.new ? "text" : "password"}
                                value={passwordData.newPassword}
                                onChange={(e) =>
                                  setPasswordData({
                                    ...passwordData,
                                    newPassword: e.target.value,
                                  })
                                }
                                className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                placeholder="Enter your new password"
                                required
                                minLength={6}
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setShowPassword({
                                    ...showPassword,
                                    new: !showPassword.new,
                                  })
                                }
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
                              >
                                {showPassword.new ? (
                                  <EyeOff className="w-5 h-5" />
                                ) : (
                                  <Eye className="w-5 h-5" />
                                )}
                              </button>
                            </div>
                            <p className="text-xs text-gray-600 mt-2">
                              Password must be at least 6 characters long
                            </p>
                          </div>

                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-3">
                              Confirm New Password
                            </label>
                            <div className="relative">
                              <input
                                type={
                                  showPassword.confirm ? "text" : "password"
                                }
                                value={passwordData.confirmPassword}
                                onChange={(e) =>
                                  setPasswordData({
                                    ...passwordData,
                                    confirmPassword: e.target.value,
                                  })
                                }
                                className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                placeholder="Confirm your new password"
                                required
                                minLength={6}
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setShowPassword({
                                    ...showPassword,
                                    confirm: !showPassword.confirm,
                                  })
                                }
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
                              >
                                {showPassword.confirm ? (
                                  <EyeOff className="w-5 h-5" />
                                ) : (
                                  <Eye className="w-5 h-5" />
                                )}
                              </button>
                            </div>
                            {passwordData.newPassword &&
                              passwordData.confirmPassword &&
                              passwordData.newPassword !==
                                passwordData.confirmPassword && (
                                <p className="text-xs text-red-600 mt-2">
                                  Passwords do not match
                                </p>
                              )}
                          </div>

                          <Button
                            type="submit"
                            disabled={
                              isLoading ||
                              !passwordData.currentPassword ||
                              !passwordData.newPassword ||
                              !passwordData.confirmPassword ||
                              passwordData.newPassword !==
                                passwordData.confirmPassword
                            }
                            className="w-full bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white rounded-xl py-3 shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {isLoading ? (
                              <div className="flex items-center space-x-2">
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                <span>Updating Password...</span>
                              </div>
                            ) : (
                              <div className="flex items-center space-x-2">
                                <Shield className="w-4 h-4" />
                                <span>Update Password</span>
                              </div>
                            )}
                          </Button>
                        </form>
                      </div>

                      {/* Additional Settings */}
                      {/* <div className="border-t border-gray-200 pt-8">
                        <h4 className="text-lg font-semibold text-gray-900 mb-4">
                          Account Preferences
                        </h4>
                        <div className="space-y-4">
                          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                            <div className="flex items-center space-x-3">
                              <Mail className="w-5 h-5 text-gray-600" />
                              <div>
                                <p className="font-medium text-gray-900">
                                  Email Notifications
                                </p>
                                <p className="text-sm text-gray-600">
                                  Receive order updates via email
                                </p>
                              </div>
                            </div>
                            <div className="relative inline-block w-11 h-6">
                              <input
                                type="checkbox"
                                className="sr-only peer"
                                defaultChecked
                              />
                              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                            </div>
                          </div>

                          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                            <div className="flex items-center space-x-3">
                              <Phone className="w-5 h-5 text-gray-600" />
                              <div>
                                <p className="font-medium text-gray-900">
                                  SMS Notifications
                                </p>
                                <p className="text-sm text-gray-600">
                                  Get delivery updates via SMS
                                </p>
                              </div>
                            </div>
                            <div className="relative inline-block w-11 h-6">
                              <input
                                type="checkbox"
                                className="sr-only peer"
                                defaultChecked
                              />
                              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                            </div>
                          </div>
                        </div>
                      </div> */}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
