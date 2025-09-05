import { API_HEADERS, getApiUrl } from '../config';

export async function getcategories() {
  try {
    const res = await fetch(getApiUrl('categories'), {
      headers: API_HEADERS,
      cache: "no-store",
    });
    
    if (!res.ok) {
      throw new Error(`Failed to fetch categories: ${res.status}`);
    }
    
    const data = await res.json();
    return data;
  } catch (error) {
    console.error("Error fetching categories:", error);
    throw error;
  }
}

export async function addCategory(categoryName: string) {
  try {
    const res = await fetch(getApiUrl('categories'), {
      method: "POST",
      headers: API_HEADERS,
      body: JSON.stringify({ name: categoryName }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`Add category failed: ${errorText}`);
    }

    return res.status;
  } catch (error) {
    console.error("Error adding category:", error);
    throw error;
  }
}

export async function updateCategory(
  columnName: string,
  value: number | string,
  updateData: Record<string, any>
) {
  try {
    const url = getApiUrl('categories', { [columnName]: `eq.${value}` });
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
    console.error("Error updating category:", error);
    throw error;
  }
}

export async function deleteCategory(columnName: string, value: number | string) {
  try {
    const url = getApiUrl('categories', { [columnName]: `eq.${value}` });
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
    console.error("Error deleting category:", error);
    throw error;
  }
}