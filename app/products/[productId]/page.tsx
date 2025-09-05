import { Metadata } from "next";
import { Suspense } from "react";
import { getProducts, getProductById } from "@/lib/api/products/route";
import ProductClientView from "./ProductClientView";
import { notFound } from "next/navigation";

interface PageProps {
  params: { productId: string };
}

// ✅ SEO metadata
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const [id] = params.productId.split("-");

  // 🔹 Build-time placeholder check
  if (!id || id.startsWith("[") || id.includes("%5B")) {
    return {
      title: "Product - Aariyan Tech",
      description: "Browse electronics and devices at Aariyan Tech.",
    };
  }

  try {
    const product = await getProductById(id);
    if (!product) throw new Error("Product not found");

    return {
      title: `${product.name} - Aariyan Tech | Buy Electronics Online`,
      description: product.description?.substring(0, 160) || "",
      keywords: `${product.name}, ${product.category}, ${product.brand}, buy ${product.category} Sri Lanka`,
    };
  } catch {
    return {
      title: "Product Not Found - Aariyan Tech",
      description: "This product could not be found.",
    };
  }
}

// ✅ Pre-render valid product paths
export async function generateStaticParams() {
  try {
    const products = await getProducts();

    return products
      .filter((p: any) => p?.id) // only valid IDs
      .map((product: any) => ({
        productId: `${product.id}-${encodeURIComponent(
          product.name.toLowerCase().replace(/\s+/g, "-")
        )}`,
      }));
  } catch (error) {
    console.error("Error generating static params:", error);
    return [];
  }
}

// ✅ Main Product Page
export default async function ProductPage({ params }: PageProps) {
  const [id] = params.productId.split("-");

  // 🔹 Prevent API call if placeholder
  if (!id || id.startsWith("[") || id.includes("%5B")) {
    return <div>Loading product...</div>;
  }

  try {
    const product = await getProductById(id);

    if (!product) return notFound();

    return (
      <Suspense fallback={<div>Loading product details...</div>}>
        <ProductClientView  params={params} />
      </Suspense>
    );
  } catch (error) {
    console.error("Error fetching product by id:", error);
    return notFound();
  }
}
