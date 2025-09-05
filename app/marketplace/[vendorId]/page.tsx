import { getVendors } from "@/lib/api/vendors/route";
import VendorDetailPage from "./VendorDetailPage"; // Your existing component

// Tell Next.js which vendor IDs to pre-render
export async function generateStaticParams() {
  const vendors = await getVendors();
  return vendors.map((vendor:any) => ({
    vendorId: vendor.id.toString(),
  }));
}

// Default export page
export default async function Page({ params }: { params: { vendorId: string } }) {
  return <VendorDetailPage vendorId={Number(params.vendorId)} />;
}
