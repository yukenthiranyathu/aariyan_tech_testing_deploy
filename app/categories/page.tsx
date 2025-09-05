import { Metadata } from "next";
import Link from "next/link";
import {
  Monitor,
  Laptop,
  Smartphone,
  Headphones,
  Keyboard,
  Mouse,
  Camera,
  Gamepad2,
  Package,
} from "lucide-react";
import { getcategories } from "@/lib/api/categories/route";
import { getBrands } from "@/lib/api/brands/route";

export const metadata: Metadata = {
  title:
    "Product Categories - Aariyan Tech | Electronics, Computers & Accessories",
  description:
    "Browse our complete range of electronics categories including computers, laptops, smartphones, accessories and more at Aariyan Tech Sri Lanka.",
  keywords:
    "electronics categories, computer categories, laptop types, smartphone brands, tech accessories Sri Lanka",
};

// Icon mapping for categories
const getCategoryIcon = (categoryName: string) => {
  const name = categoryName.toLowerCase();
  if (name.includes("computer") || name.includes("desktop")) return Monitor;
  if (name.includes("laptop") || name.includes("notebook")) return Laptop;
  if (name.includes("phone") || name.includes("mobile")) return Smartphone;
  if (name.includes("headphone") || name.includes("audio")) return Headphones;
  if (name.includes("keyboard")) return Keyboard;
  if (name.includes("mouse")) return Mouse;
  if (name.includes("camera")) return Camera;
  if (name.includes("game") || name.includes("gaming")) return Gamepad2;
  return Monitor; // default icon
};

// Color mapping for categories
const getCategoryColor = (categoryName: string) => {
  const name = categoryName.toLowerCase();
  if (name.includes("computer") || name.includes("desktop"))
    return "from-blue-500 to-blue-700";
  if (name.includes("laptop") || name.includes("notebook"))
    return "from-purple-500 to-purple-700";
  if (name.includes("phone") || name.includes("mobile"))
    return "from-green-500 to-green-700";
  if (name.includes("headphone") || name.includes("audio"))
    return "from-red-500 to-red-700";
  if (name.includes("keyboard") || name.includes("mouse"))
    return "from-orange-500 to-orange-700";
  if (name.includes("camera")) return "from-teal-500 to-teal-700";
  if (name.includes("game") || name.includes("gaming"))
    return "from-pink-500 to-pink-700";
  return "from-gray-500 to-gray-700"; // default color
};

export default async function CategoriesPage() {
  let categories = [];
  let brands = [];

  try {
    categories = await getcategories();
    brands = await getBrands();
  } catch (error) {
    console.error("Error fetching categories:", error);
  }

  // Add icons and colors to categories
  const categoriesWithIcons = categories.map((category: any) => ({
    id: category.id,
    name: category.name,
    image: category.image || null,
    icon: getCategoryIcon(category.name),
    color: getCategoryColor(category.name),
    subcategories: category.subcategories,
  }));

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4 font-heading">
            Product Categories
          </h1>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Explore our comprehensive range of electronics, computers, and tech
            accessories. Find exactly what you're looking for with our organized
            category system.
          </p>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {categoriesWithIcons.map((category: any) => {
            const IconComponent = category.icon;
            return (
              <Link
                key={category.id}
                href={`/categories/${category.id}`}
                className="group"
              >
                <div className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 h-full border border-gray-100 hover:border-blue-200">
                  <div className="relative h-48">
                    {category.image ? (
                      <img
                        src={category.image}
                        alt={category.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    ) : (
                      <div
                        className={`w-full h-full bg-gradient-to-r ${category.color} flex items-center justify-center`}
                      >
                        <IconComponent className="w-12 h-12 text-white" />
                      </div>
                    )}
                    <div
                      className={`absolute inset-0 bg-gradient-to-t ${category.color} opacity-80 group-hover:opacity-90 transition-opacity duration-300`}
                    />

                    <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-4">
                      {/* <div className="bg-white/20 backdrop-blur-sm rounded-full p-3 mb-3">
                        <IconComponent className="w-8 h-8" />
                      </div> */}
                      <h3 className="text-xl font-bold mb-2 text-center">
                        {category.name}
                      </h3>
                      {/* <span className="text-sm font-medium bg-white/30 px-3 py-1 rounded-full">
                        {category.itemCount}+ Items
                      </span> */}
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="mb-4">
                      <h4 className="text-sm font-semibold text-gray-900 mb-2">
                        Popular Items:
                      </h4>
                      <div className="flex flex-wrap gap-1">
                        {category.subcategories.map((sub: any, index: any) => (
                          <span
                            key={index}
                            className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded"
                          >
                            {sub.name}
                          </span>
                        ))}
                        {category.subcategories.length > 3 && (
                          <span className="text-xs text-gray-500">
                            +{category.subcategories.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>

                    {/* <div className="text-sm text-gray-500">
                      Price Range:{" "}
                      <span className="font-medium text-gray-700">
                        {category.priceRange}
                      </span>
                    </div> */}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Popular Brands Section */}
        <div className="mt-16 bg-white rounded-2xl p-8 shadow-lg">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-8">
            Popular Brands We Carry
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
            {brands.map((brand: any, index: any) => (
              <Link
                href={`/brands/${brand.id}`}
                className="text-blue-500 hover:underline"
              >
                <div
                  key={index}
                  className="group bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 border border-gray-200 hover:border-blue-300 cursor-pointer p-6 flex flex-col items-center"
                >
                  <div className="w-20 h-20 bg-gray-100 rounded-lg mb-4 flex items-center justify-center p-2 group-hover:bg-blue-50 transition-colors">
                    {brand.image ? (
                      <img
                        src={brand.image}
                        alt={brand.name}
                        className="max-w-full max-h-full object-contain"
                      />
                    ) : (
                      <Package className="w-8 h-8 text-gray-400" />
                    )}
                  </div>
                  <span className="text-sm font-medium text-gray-700 text-center group-hover:text-blue-600 transition-colors">
                    {brand.name}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Category Stats */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-xl text-center">
            <div className="text-3xl font-bold mb-2">1000+</div>
            <div className="text-blue-100">Products Available</div>
          </div>
          <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-6 rounded-xl text-center">
            <div className="text-3xl font-bold mb-2">50+</div>
            <div className="text-green-100">International Brands</div>
          </div>
          <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white p-6 rounded-xl text-center">
            <div className="text-3xl font-bold mb-2">24/7</div>
            <div className="text-purple-100">Customer Support</div>
          </div>
        </div>
      </div>
    </div>
  );
}
