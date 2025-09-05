import { Metadata } from "next";
import { notFound } from "next/navigation";
import BrandPageClient from "./BrandPageClient";
import { getBrands } from "@/lib/api/brands/route";
import { getProducts } from "@/lib/api/products/route";
import { getcategories } from "@/lib/api/categories/route";

interface PageProps {
  params: { brandId: string };
  searchParams: { [key: string]: string | string[] | undefined };
}

// ✅ SEO metadata
export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const brandId = params.brandId;

  // 🔹 build-time placeholder check
  if (!brandId || brandId.startsWith("[") || brandId.includes("%5B")) {
    return {
      title: "Brand - Aariyan Tech",
      description: "Browse our brands of electronics and computing devices",
    };
  }

  return {
    title: `Brand ${brandId} - Aariyan Tech`,
    description: `Browse our selection of products from brand ${brandId} at Aariyan Tech.`,
  };
}

// ✅ generateStaticParams with safe guard
export async function generateStaticParams() {
  try {
    const brands = await getBrands();

    return brands
      .filter((brand: any) => brand?.id) // only valid IDs
      .map((brand: any) => ({
        brandId: String(brand.id), // string type always
      }));
  } catch (error) {
    console.error("Error generating static params:", error);
    return [];
  }
}

// ✅ Main Brand page
export default async function BrandPage({ params }: PageProps) {
  const brandId = params.brandId;

  // 🔹 skip API if placeholder
  if (!brandId || brandId.startsWith("[") || brandId.includes("%5B")) {
    return <div>Loading brand...</div>;
  }

  try {
    const [brands, categories, products] = await Promise.all([
      getBrands(),
      getcategories(),
      getProducts(),
    ]);

    const brand = brands.find((brand: any) => String(brand.id) === brandId);

    if (!brand) {
      console.error(`Brand not found: ${brandId}`);
      return notFound();
    }

    return (
      <BrandPageClient
        brands={brands}
        categories={categories}
        products={products}
      />
    );
  } catch (error) {
    console.error("Error fetching brand data:", error);
    return notFound();
  }
}
