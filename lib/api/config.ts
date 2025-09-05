const SUPABASE_URL = "https://bgvzpdudoyyjkaltijae.supabase.co/rest/v1";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJndnpwZHVkb3l5amthbHRpamFlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYwNTg1MzEsImV4cCI6MjA3MTYzNDUzMX0.3-S8CNwq0pB5qmkgvk13-S-Pf_Y_OGUaFeSBimS2wcc";

export const API_HEADERS = {
  apikey: SUPABASE_KEY,
  Authorization: `Bearer ${SUPABASE_KEY}`,
  "Content-Type": "application/json",
};

export const getApiUrl = (endpoint: string, queryParams?: Record<string, string | number>) => {
  let url = `${SUPABASE_URL}/${endpoint}`;
  
  if (queryParams) {
    const params = new URLSearchParams();
    Object.entries(queryParams).forEach(([key, value]) => {
      params.append(key, value.toString());
    });
    url += `?${params.toString()}`;
  }
  
  return url;
};

export default SUPABASE_URL;