import { API_HEADERS, getApiUrl } from '../config';

export async function getBrands() {
  try {
    const res = await fetch(getApiUrl('brands'), {
      headers: API_HEADERS,
    });
    
    if (!res.ok) {
      throw new Error(`Failed to fetch brands: ${res.status}`);
    }
    
    const data = await res.json();
    return data;
  } catch (error) {
    console.error("Error fetching brands:", error);
    throw error;
  }
}

export async function addBrand(brandName: string) {
  try {
    const res = await fetch(getApiUrl('brands'), {
      method: "POST",
      headers: API_HEADERS,
      body: JSON.stringify({ name: brandName }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`Add brand failed: ${errorText}`);
    }

    return res.status;
  } catch (error) {
    console.error("Error adding brand:", error);
    throw error;
  }
}

export async function updateBrand(
  columnName: string,
  value: number | string,
  updateData: Record<string, any>
) {
  try {
    const url = getApiUrl('brands', { [columnName]: `eq.${value}` });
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
    console.error("Error updating brand:", error);
    throw error;
  }
}

export async function deleteBrand(columnName: string, value: number | string) {
  try {
    const url = getApiUrl('brands', { [columnName]: `eq.${value}` });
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
    console.error("Error deleting brand:", error);
    throw error;
  }
}