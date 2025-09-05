import { Metadata } from "next";
import { notFound } from "next/navigation";
import CategoryPageClient from "./CategoryPageClient";
import { getcategories } from "@/lib/api/categories/route";
import { getBrands } from "@/lib/api/brands/route";
import { getProducts } from "@/lib/api/products/route";

interface PageProps {
  params: { categoryId: string };
  searchParams: { [key: string]: string | string[] | undefined };
}

// ✅ SEO metadata
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const categoryId = params.categoryId;

  // 🔹 build-time placeholder check
  if (!categoryId || categoryId.startsWith("[") || categoryId.includes("%5B")) {
    return {
      title: "Category - Aariyan Tech",
      description: "Browse our categories of electronics and computing devices",
    };
  }

  return {
    title: `Category ${categoryId} - Aariyan Tech`,
    description: `Browse our selection of products in category ${categoryId} at Aariyan Tech.`,
  };
}

// ✅ generateStaticParams with safe guard
export async function generateStaticParams() {
  try {
    const categories = await getcategories();

    return categories
      .filter((cat: any) => cat?.id) // only valid IDs
      .map((cat: any) => ({
        categoryId: String(cat.id), // string type always
      }));
  } catch (error) {
    console.error("Error generating static params:", error);
    return [];
  }
}

// ✅ Main Category page
export default async function CategoryPage({ params }: PageProps) {
  const categoryId = params.categoryId;

  // 🔹 skip API if placeholder
  if (!categoryId || categoryId.startsWith("[") || categoryId.includes("%5B")) {
    return <div>Loading category...</div>;
  }

  try {
    const [categories, brands, products] = await Promise.all([
      getcategories(),
      getBrands(),
      getProducts(),
    ]);

    const category = categories.find((cat: any) => String(cat.id) === categoryId);

    if (!category) {
      console.error(`Category not found: ${categoryId}`);
      return notFound();
    }

    return (
      <CategoryPageClient
        categories={categories}
        brands={brands}
      
      />
    );
  } catch (error) {
    console.error("Error fetching category data:", error);
    return notFound();
  }
}
