import { API_HEADERS, getApiUrl } from "../config";

// Site Settings API Functions
export async function getSiteSettings() {
  try {
    const res = await fetch(getApiUrl("site_settings"), {
      headers: API_HEADERS,
      cache: "no-cache",
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch site settings: ${res.status}`);
    }

    const data = await res.json();
    // Return the first settings record or default values
    return data[0] || null;
  } catch (error) {
    console.error("Error fetching site settings:", error);
    throw error;
  }
}

export async function updateSiteSettings(settingsData: any) {
  try {
    const SETTINGS_ID = 1; // Fixed ID for singleton site settings row

    const url = getApiUrl("site_settings"); // No filter needed for upsert
    const res = await fetch(url, {
      method: "POST", // UPSERT happens on POST
      headers: {
        ...API_HEADERS,
        Prefer: "resolution=merge-duplicates", // Upsert behavior
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        {
          id: SETTINGS_ID, // Important for upsert key
          logo: settingsData.logo,
          website_name: settingsData.website_name,
          sub_heading: settingsData.sub_heading,
          description: settingsData.description,
          address_line_one: settingsData.address_line_one,
          address_line_two: settingsData.address_line_two,
          state: settingsData.state,
          country: settingsData.country,
          province: settingsData.province,
          city: settingsData.city,
          email: settingsData.email,
          mobile: settingsData.mobile,
          shipping_fee: settingsData.shipping_fee,
          is_free_shipping: settingsData.is_free_shipping,
          free_shipping_amount: settingsData.free_shipping_amount,
        },
      ]),
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`Upsert site settings failed: ${errorText}`);
    }

    return true;
  } catch (error) {
    console.error("Error upserting site settings:", error);
    throw error;
  }
}

export async function createSiteSettings(settingsData: any) {
  try {
    const res = await fetch(getApiUrl("site_settings"), {
      method: "POST",
      headers: API_HEADERS,
      body: JSON.stringify({
        logo: settingsData.logo,
        website_name: settingsData.website_name,
        sub_heading: settingsData.sub_heading,
        description: settingsData.description,
        address_line_one: settingsData.address_line_one,
        address_line_two: settingsData.address_line_two,
        state: settingsData.state,
        country: settingsData.country,
        province: settingsData.province,
        city: settingsData.city,
        email: settingsData.email,
        mobile: settingsData.mobile,
        shipping_fee: settingsData.shipping_fee,
        is_free_shipping: settingsData.is_free_shipping,
        free_shipping_amount: settingsData.free_shipping_amount,
      }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`Create site settings failed: ${errorText}`);
    }

    return res.status;
  } catch (error) {
    console.error("Error creating site settings:", error);
    throw error;
  }
}

// Hero Templates API Functions
export async function getHeroTemplates() {
  try {
    const res = await fetch(getApiUrl("hero_templates"), {
      headers: API_HEADERS,
      cache: "no-cache",
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch hero templates: ${res.status}`);
    }

    const data = await res.json();
    return data;
  } catch (error) {
    console.error("Error fetching hero templates:", error);
    throw error;
  }
}

export async function saveHeroTemplate(templateData: any) {
  try {
    // Check if it's an update (has existing ID) or create new
    const isUpdate = templateData.id && templateData.id.length > 13; // Assuming timestamp IDs are shorter than actual DB IDs

    if (isUpdate) {
      return await updateHeroTemplate(templateData.id, templateData);
    } else {
      return await createHeroTemplate(templateData);
    }
  } catch (error) {
    console.error("Error saving hero template:", error);
    throw error;
  }
}

export async function createHeroTemplate(templateData: any) {
  try {
    const res = await fetch(getApiUrl("hero_templates"), {
      method: "POST",
      headers: API_HEADERS,
      body: JSON.stringify({
        title: templateData.title,
        subtitle: templateData.subtitle,
        description: templateData.description,
        image: templateData.image,
        cta: templateData.cta,
        is_discount: templateData.is_discount,
        discount_percentage: templateData.discount_percentage,
        button_one_name: templateData.button_one_name,
        button_one_link: templateData.button_one_link,
        button_two_name: templateData.button_two_name,
        button_two_link: templateData.button_two_link,
      }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`Create hero template failed: ${errorText}`);
    }

    return res.status;
  } catch (error) {
    console.error("Error creating hero template:", error);
    throw error;
  }
}

export async function updateHeroTemplate(
  templateId: string,
  templateData: any
) {
  try {
    const url = getApiUrl("hero_templates", { id: `eq.${templateId}` });
    const res = await fetch(url, {
      method: "PATCH",
      headers: {
        ...API_HEADERS,
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        title: templateData.title,
        subtitle: templateData.subtitle,
        description: templateData.description,
        image: templateData.image,
        cta: templateData.cta,
        is_discount: templateData.is_discount,
        discount_percentage: templateData.discount_percentage,
        button_one_name: templateData.button_one_name,
        button_one_link: templateData.button_one_link,
        button_two_name: templateData.button_two_name,
        button_two_link: templateData.button_two_link,
      }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`Update hero template failed: ${errorText}`);
    }

    return true;
  } catch (error) {
    console.error("Error updating hero template:", error);
    throw error;
  }
}

export async function deleteHeroTemplate(templateId: string) {
  try {
    const url = getApiUrl("hero_templates", { id: `eq.${templateId}` });
    const res = await fetch(url, {
      method: "DELETE",
      headers: API_HEADERS,
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`Delete hero template failed: ${errorText}`);
    }

    return true;
  } catch (error) {
    console.error("Error deleting hero template:", error);
    throw error;
  }
}

export async function getHeroTemplateById(templateId: string) {
  try {
    const url = getApiUrl("hero_templates", { id: `eq.${templateId}` });

    const res = await fetch(url, {
      headers: API_HEADERS,
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch hero template by id: ${res.status}`);
    }

    const data = await res.json();
    return data[0] || null;
  } catch (error) {
    console.error("Error fetching hero template by id:", error);
    throw error;
  }
}
