import { API_HEADERS, getApiUrl } from "../config";

export async function getOrderedProducts() {
  try {
    const res = await fetch(getApiUrl("orders"), {
      headers: API_HEADERS,
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch orders: ${res.status}`);
    }

    const data = await res.json();
    return data;
  } catch (error) {
    console.error("Error fetching orders:", error);
    throw error;
  }
}

export async function addNewOrderedProduct(ordered_product: any) {
  try {
    const res = await fetch(getApiUrl("ordered_products"), {
      method: "POST",
      headers: API_HEADERS,
      body: JSON.stringify({
        created_at: ordered_product.created_at,
        name: ordered_product.name,
        price: ordered_product.price,
        quantity: ordered_product.quantity,
        total: ordered_product.total,
        product_id: ordered_product.product_id,
        order_id: ordered_product.order_id,
      }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`Add ordered_product failed: ${errorText}`);
    }

    return res.status;
  } catch (error) {
    console.error("Error adding ordered_product:", error);
    throw error;
  }
}

export async function updateOrder(
  columnName: string,
  value: number | string,
  updateData: Record<string, any>
) {
  try {
    const url = getApiUrl("orders", { [columnName]: `eq.${value}` });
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

export async function deleteOrder(columnName: string, value: number | string) {
  try {
    const url = getApiUrl("orders", { [columnName]: `eq.${value}` });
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
