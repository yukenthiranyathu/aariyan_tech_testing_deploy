import { Metadata } from "next";
import { getBrands } from "@/lib/api/brands/route";
import { Package, Globe, HeadphonesIcon } from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = {
  title:
    "Product Categories - Aariyan Tech | Electronics, Computers & Accessories",
  description:
    "Browse our complete range of electronics categories including computers, laptops, smartphones, accessories and more at Aariyan Tech Sri Lanka.",
  keywords:
    "electronics categories, computer categories, laptop types, smartphone brands, tech accessories Sri Lanka",
};

export default async function CategoriesPage() {
  let brands = [];

  try {
    brands = await getBrands();
  } catch (error) {
    console.error("Error fetching categories:", error);
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-lg mb-6">
            <Package className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-4 font-heading">
            Explore Our Product Brands
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Discover top brands and products in electronics, computers, and
            accessories
          </p>
        </div>

        {/* Popular Brands Section */}
        <div className="mb-16">
          {/* <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center font-heading">
            Popular Brands We Carry
          </h2> */}

          {brands.length === 0 ? (
            <div className="text-center py-12">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-100 rounded-full mb-6">
                <Package className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                No brands available
              </h3>
              <p className="text-gray-500">
                Check back later for our brand catalog.
              </p>
            </div>
          ) : (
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
          )}
        </div>

        {/* Category Stats */}
        {/* <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-8 rounded-xl text-center group hover:shadow-lg transition-shadow">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-full mb-4">
              <Package className="w-8 h-8 text-white" />
            </div>
            <div className="text-4xl font-bold mb-2">1000+</div>
            <div className="text-blue-100 font-medium">Products Available</div>
          </div>
          
          <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-8 rounded-xl text-center group hover:shadow-lg transition-shadow">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-full mb-4">
              <Globe className="w-8 h-8 text-white" />
            </div>
            <div className="text-4xl font-bold mb-2">50+</div>
            <div className="text-green-100 font-medium">International Brands</div>
          </div>
          
          <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white p-8 rounded-xl text-center group hover:shadow-lg transition-shadow">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-full mb-4">
              <HeadphonesIcon className="w-8 h-8 text-white" />
            </div>
            <div className="text-4xl font-bold mb-2">24/7</div>
            <div className="text-purple-100 font-medium">Customer Support</div>
          </div>
        </div> */}
      </div>
    </div>
  );
}
