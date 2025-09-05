import { API_HEADERS, getApiUrl } from "../config";

export interface Vendor {
  id: number;
  name: string;
  shop_name: string;
  description: string;
  shop_type: string;
  cover_image: string;
  logo_image: string;
  created_at: string;
}

export async function getVendors() {
  try {
    const res = await fetch(getApiUrl("vendors"), {
      headers: API_HEADERS,
      cache: "no-cache",
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch vendors: ${res.status}`);
    }

    const data = await res.json();
    return data;
  } catch (error) {
    console.error("Error fetching vendors:", error);
    throw error;
  }
}

export async function addVendor(vendorForm: any) {
  try {
    const res = await fetch(getApiUrl("vendors"), {
      method: "POST",
      headers: API_HEADERS,
      body: JSON.stringify(vendorForm),
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`Add vendor failed: ${errorText}`);
    }

    return res.status;
  } catch (error) {
    console.error("Error adding vendor:", error);
    throw error;
  }
}

export async function updateVendor(
  columnName: string,
  value: number | string,
  updateData: Record<string, any>
) {
  try {
    const url = getApiUrl("vendors", { [columnName]: `eq.${value}` });
    const res = await fetch(url, {
      method: "PATCH",
      headers: {
        ...API_HEADERS,
        Prefer: "return=minimal",
      },
      body: JSON.stringify(updateData),
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`Update failed: ${errorText}`);
    }

    return true;
  } catch (error) {
    console.error("Error updating vendor:", error);
    throw error;
  }
}

export async function deleteVendor(columnName: string, value: number | string) {
  try {
    const url = getApiUrl("vendors", { [columnName]: `eq.${value}` });
    const res = await fetch(url, {
      method: "DELETE",
      headers: API_HEADERS,
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`Delete failed: ${errorText}`);
    }

    return true;
  } catch (error) {
    console.error("Error deleting vendor:", error);
    throw error;
  }
}

export async function getVendorById(vendorId: number) {
  try {
    const res = await fetch(getApiUrl("vendors", { id: `eq.${vendorId}` }), {
      headers: API_HEADERS,
      cache: "no-cache",
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch vendor: ${res.status}`);
    }

    const data = await res.json();
    return data;
  } catch (error) {
    console.error("Error fetching vendor:", error);
    throw error;
  }
}
