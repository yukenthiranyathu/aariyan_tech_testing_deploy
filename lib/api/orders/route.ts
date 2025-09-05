import { API_HEADERS, getApiUrl } from "../config";

// export async function getOrders() {
//   try {
//     const res = await fetch(getApiUrl("orders"), {
//       headers: API_HEADERS,
//     });

//     if (!res.ok) {
//       throw new Error(`Failed to fetch orders: ${res.status}`);
//     }

//     const data = await res.json();
//     return data;
//   } catch (error) {
//     console.error("Error fetching orders:", error);
//     throw error;
//   }
// }

export async function getOrdersById(userId: number | string) {
  try {
    const url = getApiUrl("orders", { uid: `eq.${userId}` });

    const res = await fetch(url, {
      headers: API_HEADERS,
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch orders by id: ${res.status}`);
    }

    const data = await res.json();
    // since it returns an array, we pick the first one
    return data
  } catch (error) {
    console.error("Error fetching orders by id:", error);
    throw error;
  }
}

export async function addNewOrder(orderData: any) {
  try {
    const res = await fetch(getApiUrl("orders"), {
      method: "POST",
      headers: API_HEADERS,
      body: JSON.stringify({
        id: orderData.id,
        created_at: orderData.created_at,
        uid: orderData.uid,
        status: orderData.status,
        total: orderData.total,
        delivery_fee: orderData.delivery_fee,
        delivery_type: orderData.delivery_type,
        payment_method: orderData.payment_method,
        ordered_products: orderData.ordered_products,
        selected_address: orderData.address,
        order_notes: orderData.order_notes,
      }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`Add order failed: ${errorText}`);
    }

    return res.status;
  } catch (error) {
    console.error("Error adding order:", error);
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

export async function getOrderById(orderId: number | string) {
  try {
    const url = getApiUrl("orders", { id: `eq.${orderId}` });

    const res = await fetch(url, {
      headers: API_HEADERS,
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch order by id: ${res.status}`);
    }

    const data = await res.json();
    // since it returns an array, we pick the first one
    return data[0] || null;
  } catch (error) {
    console.error("Error fetching order by id:", error);
    throw error;
  }
}

export async function changeOrderStatus(
  orderId: number | string,
  newStatus: any
) {
  try {
    const url = getApiUrl("orders", { id: `eq.${orderId}` });

    const res = await fetch(url, {
      method: "PATCH",
      headers: {
        ...API_HEADERS,
        Prefer: "return=minimal", // don't return full row
      },
      body: JSON.stringify({ status: newStatus }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`Change status failed: ${errorText}`);
    }

    return true;
  } catch (error) {
    console.error("Error changing order status:", error);
    throw error;
  }
}

export default async function handler(req: any, res: any) {
  if (req.method === "GET") {
    try {
      const { userId } = req.query;
      const url = getApiUrl("orders", { uid: `eq.${userId}` });

      const response = await fetch(url, {
        headers: API_HEADERS,
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Failed to fetch orders");
      }

      const data = await response.json();
      res.status(200).json(data);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  } else {
    res.setHeader("Allow", ["GET"]);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
