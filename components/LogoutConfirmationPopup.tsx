"use client";

import { useState } from "react";
import { X, LogOut, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppDispatch } from "@/store/hooks";
import { signOut } from "@/store/slices/authSlice";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { clearCart } from "@/store/slices/cartSlice";
import { clearAddresses } from "@/store/slices/addressSlice";

interface LogoutConfirmationPopupProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function LogoutConfirmationPopup({
  isOpen,
  onClose,
}: LogoutConfirmationPopupProps) {
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useAppDispatch();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      setIsLoading(true);
      await dispatch(signOut()).unwrap();
      // dispatch(clearCart());
      dispatch(clearAddresses());
      toast.success("Logged out successfully");
      onClose();
      router.push("/");
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Failed to log out. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <LogOut className="w-5 h-5" />
            <h2 className="text-lg font-semibold font-heading">
              Confirm Logout
            </h2>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-white hover:bg-blue-800 p-1"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="flex items-center justify-center mb-4">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
              <User className="w-8 h-8 text-blue-600" />
            </div>
          </div>

          <div className="text-center mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2 font-heading">
              Are you sure you want to log out?
            </h3>
            <p className="text-gray-600 text-sm">
              You will need to log in again to access your account, wishlist,
              and order history.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3">
            <Button
              variant="ghost"
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 border border-gray-300 hover:bg-gray-50"
            >
              Cancel
            </Button>
            <Button
              onClick={handleLogout}
              disabled={isLoading}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white"
            >
              {isLoading ? (
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Logging out...</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <LogOut className="w-4 h-4" />
                  <span>Log Out</span>
                </div>
              )}
            </Button>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-3">
          <p className="text-xs text-gray-500 text-center">
            Your cart items will be saved for your next visit.
          </p>
        </div>
      </div>
    </div>
  );
}
