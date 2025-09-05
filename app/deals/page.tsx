import { Metadata } from "next";
import Link from "next/link";
import { Zap, Gift } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getProducts } from "@/lib/api/products/route";
import DealsGrid from "@/components/DealsGrid";

export const metadata: Metadata = {
  title: "Special Deals & Offers - Aariyan Tech | Best Electronics Deals Sri Lanka",
  description: "Discover amazing deals on electronics, computers, laptops and accessories. Limited time offers with huge savings at Aariyan Tech Sri Lanka.",
  keywords: "special deals, electronics offers, laptop deals, computer discounts, Sri Lanka electronics sale",
};

export default async function DealsPage() {
  // const products = await getProducts();
  
  // const deals = products.filter(
  //   (product: any) => product.is_special === true || product.is_offer === true
  // );

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Zap className="w-8 h-8 text-yellow-500" />
            <h1 className="text-4xl font-bold text-gray-900 font-heading">
              Special Deals & Offers
            </h1>
            <Zap className="w-8 h-8 text-yellow-500" />
          </div>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Don't miss out on these incredible limited-time offers! Save big on
            the latest electronics, computers, and tech accessories.
          </p>
        </div>

        {/* Deals Grid */}
        <DealsGrid />

        {/* Call to Action */}
        <div className="text-center mt-12">
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-8 rounded-2xl">
            <h2 className="text-2xl font-bold mb-4 font-heading">
              Don't Miss Out!
            </h2>
            <p className="text-blue-100 mb-6">
              These deals won't last long. Shop now and save big on your
              favorite tech products.
            </p>
            <Link href="/categories">
              <Button
                size="lg"
                className="bg-white text-blue-600 hover:bg-blue-50 font-semibold"
              >
                <Gift className="w-5 h-5 mr-2" />
                Browse All Categories
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}