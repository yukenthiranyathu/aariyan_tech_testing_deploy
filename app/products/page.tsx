import { Metadata } from "next";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import ProductSkeleton from "@/components/ProductSkeleton";
import { getProducts } from "@/lib/api/products/route";
import { getcategories } from "@/lib/api/categories/route";
import { getBrands } from "@/lib/api/brands/route";
import Products from "./Products";

export const metadata: Metadata = {
  title: "Search Results - Aariyan Tech | Find Electronics & Tech Products",
  description:
    "Search results for electronics, computers, laptops and accessories at Aariyan Tech Sri Lanka.",
  keywords: "search electronics, find products, tech search Sri Lanka",
};

export default async function Page() {
  // const products = await getProducts();
  const categories = await getcategories();
  const brands = await getBrands();

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-50 py-8">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <ProductSkeleton key={i} />
              ))}
            </div>
          </div>
        </div>
      }
    >
      <Products categories={categories} brands={brands} />
    </Suspense>
  );
}
