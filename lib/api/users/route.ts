import { API_HEADERS, getApiUrl } from "../config";

export async function getUserById(userId: number | string) {
  try {
    const url = getApiUrl("users", { uid: `eq.${userId}` });

    const res = await fetch(url, {
      headers: API_HEADERS,
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch user by id: ${res.status}`);
    }

    const data = await res.json();
    // since it returns an array, we pick the first one
    return data[0] || null;
  } catch (error) {
    console.error("Error fetching user by id:", error);
    throw error;
  }
}

export async function addUser(userData: any) {
  try {
    const res = await fetch(getApiUrl("users"), {
      method: "POST",
      headers: API_HEADERS,
      body: JSON.stringify({
        uid: userData.uid,
        email: userData.email,
        phone: userData.phone,
        first_name: userData.first_name,
        last_name: userData.last_name,
        role: userData.role,
        created_at: new Date().toISOString(),
      }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`Add user failed: ${errorText}`);
    }

    return res.status;
  } catch (error) {
    console.error("Error adding user:", error);
    throw error;
  }
}

// export async function updateBrand(
//   columnName: string,
//   value: number | string,
//   updateData: Record<string, any>
// ) {
//   try {
//     const url = getApiUrl('brands', { [columnName]: `eq.${value}` });
//     const res = await fetch(url, {
//       method: "PATCH",
//       headers: {
//         ...API_HEADERS,
//         Prefer: "return=minimal",
//       },
//       body: JSON.stringify(updateData),
//     });

//     if (!res.ok) {
//       const errorText = await res.text();
//       throw new Error(`Update failed: ${errorText}`);
//     }

//     return true;
//   } catch (error) {
//     console.error("Error updating brand:", error);
//     throw error;
//   }
// }

// export async function deleteBrand(columnName: string, value: number | string) {
//   try {
//     const url = getApiUrl('brands', { [columnName]: `eq.${value}` });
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

