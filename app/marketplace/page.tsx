"use client";

import { useEffect, useState } from "react";
import { getVendors } from "@/lib/api/vendors/route";
import { useRouter } from "next/navigation";
import { Store, User, Search } from "lucide-react";

interface Vendor {
  id: number;
  name: string | null;
  shop_name: string | null;
  description: string | null;
  shop_type: string | null;
  cover_image: string | null;
  logo_image: string | null;
}

export default function VendorsPage() {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const router = useRouter();

  useEffect(() => {
    const fetchVendors = async () => {
      try {
        const data = await getVendors();
        setVendors(data);
      } catch (error) {
        console.error("Error fetching vendors:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchVendors();
  }, []);

  const filteredVendors = vendors.filter((vendor) => {
    return (
      vendor.shop_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vendor.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vendor.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center mb-12">
            <div className="h-12 bg-gray-200 rounded-lg w-64 mx-auto mb-4 animate-pulse"></div>
            <div className="h-6 bg-gray-200 rounded w-96 mx-auto animate-pulse"></div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-lg overflow-hidden shadow-sm animate-pulse"
              >
                <div className="h-48 bg-gray-200"></div>
                <div className="p-6 space-y-4">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  <div className="h-3 bg-gray-200 rounded w-full"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-lg mb-6">
            <Store className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-4 font-heading">
            Discover Amazing Vendors
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Explore our curated collection of trusted vendors
          </p>
        </div>

        <div className="py-4 mb-6">
          <div className="relative max-w-2xl mx-auto">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search vendors, shops, or descriptions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
            />
          </div>
        </div>

        {searchTerm && (
          <div className="mb-6">
            <p className="text-gray-600">
              {filteredVendors.length} vendor
              {filteredVendors.length !== 1 ? "s" : ""} found for "{searchTerm}"
            </p>
          </div>
        )}

        {filteredVendors.length === 0 ? (
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-100 rounded-full mb-6">
              <Store className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {vendors.length === 0
                ? "No vendors available"
                : "No vendors match your search"}
            </h3>
            <p className="text-gray-500 mb-6">
              {vendors.length === 0
                ? "Check back later for new vendors."
                : "Try adjusting your search terms."}
            </p>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Clear Search
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredVendors.map((vendor) => (
              <div
                key={vendor.id}
                onClick={() => router.push(`/marketplace/${vendor.id}`)}
                className="group bg-white rounded-lg cursor-pointer shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden border border-gray-200 hover:border-blue-300"
              >
                <div className="relative h-48 bg-gray-100 overflow-hidden">
                  {vendor.cover_image ? (
                    <img
                      src={vendor.cover_image}
                      alt={vendor.shop_name || "Vendor cover"}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center">
                      <Store className="w-12 h-12 text-gray-400" />
                    </div>
                  )}

                  {vendor.logo_image && (
                    <div className="absolute -bottom-6 left-6 w-12 h-12 rounded-lg border-2 border-white overflow-hidden shadow-md bg-white">
                      <img
                        src={vendor.logo_image}
                        alt={vendor.shop_name || "Vendor logo"}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>

                <div className="p-6 pt-8">
                  {vendor.shop_type && (
                    <span className="inline-block text-xs font-semibold text-blue-700 bg-blue-50 px-2 py-1 rounded-md mb-3">
                      {vendor.shop_type}
                    </span>
                  )}

                  <h3 className="text-lg font-bold text-gray-900 mb-2">
                    {vendor.shop_name || "Unnamed Shop"}
                  </h3>

                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
                    <User className="w-4 h-4" />
                    <span>{vendor.name || "Unknown Owner"}</span>
                  </div>

                  {vendor.description && (
                    <p className="text-sm text-gray-600 line-clamp-2 mb-4">
                      {vendor.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}