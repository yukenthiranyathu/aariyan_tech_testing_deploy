import { API_HEADERS, getApiUrl } from "../config";

export async function getCart() {
  try {
    const res = await fetch(getApiUrl("cart"), {
      headers: API_HEADERS,
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch cart: ${res.status}`);
    }

    const data = await res.json();
    return data;
  } catch (error) {
    console.error("Error fetching cart:", error);
    throw error;
  }
}

export async function addCart(cart: any) {
  try {
    const res = await fetch(getApiUrl("cart"), {
      method: "POST",
      headers: API_HEADERS,
      body: JSON.stringify({
        uid: cart.uid,
        created_at: new Date().toISOString(),
        products: cart.products,
      }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`Add cart failed: ${errorText}`);
    }

    return res.status;
  } catch (error) {
    console.error("Error adding cart:", error);
    throw error;
  }
}

export async function updateCart(
  columnName: string,
  value: number | string,
  updateData: Record<string, any>
) {
  try {
    const url = getApiUrl("cart", { [columnName]: `eq.${value}` });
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
    console.error("Error updating cart:", error);
    throw error;
  }
}

// export async function deleteBrand(columnName: string, value: number | string) {
//   try {
//     const url = getApiUrl("brands", { [columnName]: `eq.${value}` });
//     const res = await fetch(url, {
//       method: "DELETE",
//       headers: API_HEADERS,
//     });

//     if (!res.ok) {
//       const errorText = await res.text();
//       throw new Error(`Delete failed: ${errorText}`);
//     }

//     return true;
//   } catch (error) {
//     console.error("Error deleting brand:", error);
//     throw error;
//   }
// }
