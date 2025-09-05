"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  ShoppingCart,
  Menu,
  X,
  User,
  MapPin,
  Phone,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Logo from "@/public/aariyanLogo.png";
import AuthPopup from "./AuthPopup";
import LogoutConfirmationPopup from "./LogoutConfirmationPopup";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { checkSession } from "@/store/slices/authSlice";
import { RootState } from "@/store/store";

// Interfaces for better type safety
interface Subcategory {
  id: string;
  name: string;
}

interface Category {
  id: string;
  name: string;
  subcategories: Subcategory[];
}

interface NavigationProps {
  categories: Category[];
}

// Mobile Menu Component for better code organization
const MobileMenu = ({
  isOpen,
  onClose,
  categories,
  searchQuery,
  setSearchQuery,
  handleSearch,
}: {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  handleSearch: (e: React.FormEvent) => void;
}) => {
  if (!isOpen) return null;

  return (
    <div className="md:hidden bg-white border-t shadow-lg">
      <div className="container mx-auto px-4 py-4 space-y-4">
        {/* Mobile Search */}
        <div className="relative">
          <form onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full py-2 px-4 pr-10 border border-gray-300 rounded-lg"
            />
            <button
              type="submit"
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-blue-600"
            >
              <Search className="w-5 h-5" />
            </button>
          </form>
        </div>

        {/* Mobile Categories */}
        <div className="space-y-2">
          {categories.map((category, index) => (
            <Link
              key={index}
              href={`/categories/${category.id}`}
              className="block py-2 text-gray-700 hover:text-blue-600"
              onClick={onClose}
            >
              {category.name}
            </Link>
          ))}
        </div>

        {/* Mobile Links */}
        <div className="pt-4 border-t space-y-2">
          <Link href="/account" className="block py-2 text-gray-700">
            Account
          </Link>
          <Link href="/support" className="block py-2 text-gray-700">
            Support
          </Link>
        </div>
      </div>
    </div>
  );
};

// Category Dropdown Component
const CategoryDropdown = ({
  category,
  hoveredCategory,
  setHoveredCategory,
}: {
  category: Category;
  hoveredCategory: string | null;
  setHoveredCategory: (category: string | null) => void;
}) => {
  return (
    <div
      className="relative"
      onMouseEnter={() => setHoveredCategory(category.name)}
      onMouseLeave={() => setHoveredCategory(null)}
    >
      <Link
        href={`/categories/${category.id}`}
        className="text-gray-700 hover:text-blue-600 font-medium transition-colors duration-200"
      >
        {category.name}
      </Link>

      {/* Dropdown Menu */}
      <div
        className={`absolute top-full left-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg opacity-0 invisible transition-all duration-200 ${
          hoveredCategory === category.name ? "opacity-100 visible" : ""
        }`}
      >
        <div className="p-4">
          <h4 className="font-semibold text-gray-900 mb-3 font-heading">
            {category.name}
          </h4>
          <div className="space-y-2">
            {category.subcategories.map((sub, index) => (
              <Link
                key={index}
                href={`/categories/${
                  category.id
                }?subcategory=${encodeURIComponent(sub.name)}`}
                className="block text-sm text-gray-600 hover:text-blue-600 transition-colors duration-200 py-1"
              >
                {sub.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default function Navigation({ categories,site_settings }: {
  categories: Category[];
  site_settings:any;}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const [isAuthPopupOpen, setIsAuthPopupOpen] = useState(false);
  const [isLogoutPopupOpen, setIsLogoutPopupOpen] = useState(false);

  const router = useRouter();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const dispatch = useAppDispatch();

  const { user } = useAppSelector((state) => state.authSlice);
  const cart = useAppSelector((state: RootState) => state.cartSlice.items);
  const cartItemsQty = cart.reduce((total, item) => total + item.quantity, 0);

  useEffect(() => {
    dispatch(checkSession());
  }, [dispatch]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
      searchInputRef.current?.blur();
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white shadow-lg">
      <AuthPopup
        isOpen={isAuthPopupOpen}
        onClose={() => setIsAuthPopupOpen(false)}
      />
      <LogoutConfirmationPopup
        isOpen={isLogoutPopupOpen}
        onClose={() => setIsLogoutPopupOpen(false)}
      />

      {/* Top Bar */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white py-2">
        <div className="container mx-auto px-4 flex justify-between items-center text-sm">
          <div className="flex items-center space-x-4">
            <div className="flex items-center">
              <MapPin className="w-4 h-4 mr-1" />
              <span>Vavuniya, Sri Lanka</span>
            </div>
            <div className="flex items-center">
              <Phone className="w-4 h-4 mr-1" />
              <span>{site_settings?.mobile}</span>
            </div>
          </div>
          {site_settings.is_free_shipping ? (
            <div className="hidden md:block">
            <span>Free Delivery for Orders Over Rs. {site_settings.free_shipping_amount.toLocaleString()}</span>
          </div>
          ):null}
          
        </div>
      </div>

      {/* Main Navigation */}
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <div className="">
              <Image src={site_settings.logo} width={50} height={50} alt="Logo" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-blue-600 font-heading">
                {site_settings.website_name}
              </h1>
              <p className="text-xs text-gray-500">{site_settings.sub_heading}</p>
            </div>
          </Link>

          {/* Search Bar */}
          <div className="hidden md:flex flex-1 max-w-2xl mx-8">
            <div className="relative w-full">
              <form onSubmit={handleSearch} className="w-full">
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search for electronics, laptops, accessories..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full py-3 px-4 pr-12 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                />
                <Button
                  type="submit"
                  size="sm"
                  className="absolute right-2 top-[8px] glossy-button h-8"
                >
                  <Search className="w-4 h-4" />
                </Button>
              </form>
            </div>
          </div>

          {/* Right Menu */}
          <div className="flex items-center space-x-4">
            <Link href="/cart">
              <Button
                variant="ghost"
                size="sm"
                className="flex items-center space-x-1 relative"
              >
                <ShoppingCart className="w-5 h-5" />
                <span className="hidden md:inline">Cart</span>
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {cartItemsQty || 0}
                </span>
              </Button>
            </Link>
            {user ? (
              <>
                <Link href="/account">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="hidden md:flex items-center space-x-1"
                  >
                    <User className="w-5 h-5" />
                    <span>Account</span>
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  className="hidden md:flex items-center space-x-1"
                  onClick={() => setIsLogoutPopupOpen(true)}
                >
                  <User className="w-5 h-5" />
                  <span>LogOut</span>
                </Button>
              </>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                className="hidden md:flex items-center space-x-1"
                onClick={() => setIsAuthPopupOpen(true)}
              >
                <User className="w-5 h-5" />
                <span>Login / Register</span>
              </Button>
            )}

            <Button
              variant="ghost"
              size="sm"
              className="md:hidden"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </Button>
          </div>
        </div>

        {/* Categories Navigation */}
        <nav className="hidden md:flex items-center justify-between mt-4 pt-4 border-t relative">
          <div className="flex space-x-8">
            {categories.map((category, index) => (
              <div key={index}>
                <CategoryDropdown
                  key={category.id}
                  category={category}
                  hoveredCategory={hoveredCategory}
                  setHoveredCategory={setHoveredCategory}
                />
              </div>
            ))}
            <Link
              href="/deals"
              className="text-red-600 hover:text-red-700 font-semibold"
            >
              Special Deals
            </Link>
          </div>
          <div className="flex space-x-6 text-sm">
            <Link href="/support" className="text-gray-600 hover:text-blue-600">
              Support
            </Link>
          </div>
        </nav>
      </div>

      {/* Mobile Menu */}
      <MobileMenu
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        categories={categories}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        handleSearch={handleSearch}
      />
    </header>
  );
}
