import { API_HEADERS, getApiUrl } from "../config";

export async function getProducts() {
  try {
    const res = await fetch(getApiUrl("products"), {
      headers: API_HEADERS,
      cache: "no-store",
      // next: { revalidate: 10 },
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch products: ${res.status}`);
    }

    const data = await res.json();
    return data;
  } catch (error) {
    console.error("Error fetching products:", error);
    throw error;
  }
}

export async function addProduct(product: any) {
  try {
    const res = await fetch(getApiUrl("products"), {
      method: "POST",
      headers: API_HEADERS,
      body: JSON.stringify({
        name: product.name,
        description: product.description,
        price: product.price,
        category: product.category,
        brand: product.brand,
        sub_category: product.subcategory,
        is_featured: product.isFeatured,
        is_offer: product.isOffer,
        offer_price: product.offerPrice,
        special_tags: product.specialTags,
        is_special: product.isSpecial,
        special_end_time: product.specialEndTime,
        special_price: product.specialPrice,
        specs: product.specs,
        images: product.images,
        stock_qty: product.stock_qty,
        condition: product.condition,
      }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`Add product failed: ${errorText}`);
    }

    return res;
  } catch (error) {
    console.error("Error adding product:", error);
    throw error;
  }
}

export async function updateProduct(
  columnName: string,
  value: number | string,
  updateData: Record<string, any>
) {
  try {
    const url = getApiUrl("products", { [columnName]: `eq.${value}` });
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
    console.error("Error updating product:", error);
    throw error;
  }
}

export async function deleteProduct(
  columnName: string,
  value: number | string
) {
  try {
    const url = getApiUrl("products", { [columnName]: `eq.${value}` });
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
    console.error("Error deleting product:", error);
    throw error;
  }
}

export async function getProductById(id: number | string) {
  try {
    const url = getApiUrl("products", { id: `eq.${id}` });

    const res = await fetch(url, {
      headers: API_HEADERS,
      cache: "no-store", // always fetch fresh data
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch product with id ${id}: ${res.status}`);
    }

    const data = await res.json();

    // API usually returns an array when filtering
    if (!data || data.length === 0) {
      throw new Error(`Product with id ${id} not found`);
    }

    return data[0];
  } catch (error) {
    console.error("Error fetching product by id:", error);
    throw error;
  }
}

export async function updateProductStock(
  id: number | string,
  newStockQty: number
) {
  try {
    const url = getApiUrl("products", { id: `eq.${id}` });

    const res = await fetch(url, {
      method: "PATCH",
      headers: {
        ...API_HEADERS,
        Prefer: "return=minimal", // so the API doesn't return full body
      },
      body: JSON.stringify({
        stock_qty: newStockQty,
      }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`Failed to update stock: ${errorText}`);
    }

    return true;
  } catch (error) {
    console.error("Error updating product stock:", error);
    throw error;
  }
}
