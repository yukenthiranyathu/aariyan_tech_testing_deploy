import { API_HEADERS, getApiUrl } from "../config";

export async function updateUser(
  id: number | string,
  updateData: Record<string, any>
) {
  try {
    const url = getApiUrl("users", { ["uid"]: `eq.${id}` });
    const res = await fetch(url, {
      method: "PATCH",
      headers: {
        ...API_HEADERS,
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        email: updateData.email,
        first_name: updateData.first_name,
        last_name: updateData.last_name,
        phone: updateData.phone,
        dob: updateData.dob || null,
        profile_image: updateData.profile_image,
        updated_at: new Date().toISOString(),
      }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`Update failed: ${errorText}`);
    }

    return true;
  } catch (error) {
    console.error("Error updating user:", error);
    throw error;
  }
}
