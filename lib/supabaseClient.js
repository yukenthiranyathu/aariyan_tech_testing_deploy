import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://bgvzpdudoyyjkaltijae.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJndnpwZHVkb3l5amthbHRpamFlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYwNTg1MzEsImV4cCI6MjA3MTYzNDUzMX0.3-S8CNwq0pB5qmkgvk13-S-Pf_Y_OGUaFeSBimS2wcc";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
export default supabase;
