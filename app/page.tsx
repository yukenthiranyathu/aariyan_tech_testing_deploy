import HeroSection from "@/components/HeroSection";
import FeaturedCategories from "@/components/FeaturedCategories";
import FeaturedProducts from "@/components/FeaturedProducts";
import SpecialDeals from "@/components/SpecialDeals";
import WhyChooseUs from "@/components/WhyChooseUs";
import Newsletter from "@/components/Newsletter";
import { getcategories } from "@/lib/api/categories/route";
import { getBrands } from "@/lib/api/brands/route";
import { getProducts } from "@/lib/api/products/route";
import {
  getHeroTemplates,
  getSiteSettings,
} from "@/lib/api/site_settings/route";
import ShopByBrands from "@/components/ShopByBrands";
import ShopByStore from "@/components/ShopByStore";

export default async function HomePage() {
  // const categories = await getcategories();
  // const brands = await getBrands();
  // const products = await getProducts();
  // const site_settings=await getSiteSettings();
  const templates = await getHeroTemplates();
  return (
    <div className="min-h-screen">
      <HeroSection templates={templates} />
      <FeaturedProducts />
      <SpecialDeals />
      <FeaturedCategories />
      <ShopByBrands />
      <ShopByStore />
      <WhyChooseUs />
      {/* <Newsletter /> */}
    </div>
  );
}
