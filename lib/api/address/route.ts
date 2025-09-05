import { API_HEADERS, getApiUrl } from "../config";

// export async function getAddresses() {
//   try {
//     const res = await fetch(getApiUrl("addresses"), {
//       headers: API_HEADERS,
//     });

//     if (!res.ok) {
//       throw new Error(`Failed to fetch addresses: ${res.status}`);
//     }

//     const data = await res.json();
//     return data;
//   } catch (error) {
//     console.error("Error fetching addresses:", error);
//     throw error;
//   }
// }

export async function getAddressesById(userId: number | string) {
  try {
    const url = getApiUrl("addresses", { uid: `eq.${userId}` });

    const res = await fetch(url, {
      headers: API_HEADERS,
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch address by id: ${res.status}`);
    }

    const data = await res.json();
    // since it returns an array, we pick the first one
    return data
  } catch (error) {
    console.error("Error fetching address by id:", error);
    throw error;
  }
}

export async function addNewAddress(address: any) {
  try {
    const res = await fetch(getApiUrl("addresses"), {
      method: "POST",
      headers: API_HEADERS,
      body: JSON.stringify({
        uid: address.uid,
        created_at: new Date().toISOString(),
        is_selected: address.is_default,
        postal_code: address.postal_code,
        city: address.city,
        phone: address.phone,
        province: address.province,
        address_line_one: address.address_line_one,
        address_line_two: address.address_line_two,
        first_name: address.first_name,
        last_name: address.last_name,
        email: address.email,
        type: address.type,
      }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`Add address failed: ${errorText}`);
    }

    return res.status;
  } catch (error) {
    console.error("Error adding address:", error);
    throw error;
  }
}

export async function updateAddresses(
  columnName: string,
  value: number | string,
  updateData: Record<string, any>
) {
  try {
    const url = getApiUrl("addresses", { [columnName]: `eq.${value}` });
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

export async function deleteAddress(
  columnName: string,
  value: number | string
) {
  try {
    const url = getApiUrl("addresses", { [columnName]: `eq.${value}` });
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
    console.error("Error deleting address:", error);
    throw error;
  }
}
