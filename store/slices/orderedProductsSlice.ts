// store/slices/orderedProductsSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { supabase } from "@/lib/supabaseClient";

interface OrderedProduct {
  id: number;
  created_at: string;
  updated_at: string | null;
  name: string | null;
  price: number | null;
  description: string | null;
  category: string | null;
  sub_category: string | null;
  brand: string | null;
  is_featured: boolean | null;
  is_offer: boolean | null;
  offer_price: number | null;
  buyers_count: number | null;
  special_tags: any | null;
  is_special: boolean | null;
  special_end_time: string | null;
  special_price: number | null;
  specs: any | null;
  images: any | null;
  condition: string | null;
  ratings: number | null;
  stock_qty: number | null;
  product_id: string | null;
  cost_price: number | null;
  min_stock_alert: number | null;
  availability: string | null;
  warranty: string | null;
  release_date: string | null;
  color_options: any | null;
  weight: string | null;
  dimensions: any | null;
  operating_system: string | null;
  os_version: string | null;
  processor: string | null;
  ram: string | null;
  storage: string | null;
  display_size: string | null;
  display_type: string | null;
  resolution: string | null;
  refresh_rate: string | null;
  camera_specs: string | null;
  battery_capacity: string | null;
  charging: string | null;
  network: string | null;
  connectivity: string | null;
  sensors: string | null;
  gpu: string | null;
  battery_life: string | null;
  keyboard_features: string | null;
  ports: string | null;
  webcam: string | null;
  panel_type: string | null;
  smart_features: string | null;
  speakers: string | null;
  power_consumption: string | null;
  compatibility: string | null;
  order_id: string | null;
  uid: string | null;
}

interface OrderedProductsState {
  orderedProducts: OrderedProduct[];
  loading: boolean;
  error: string | null;
}

const initialState: OrderedProductsState = {
  orderedProducts: [],
  loading: false,
  error: null,
};

// Fetch ordered products for user
export const fetchOrderedProducts = createAsyncThunk(
  "orderedProducts/fetchOrderedProducts",
  async (uid: string, { rejectWithValue }) => {
    try {
      const { data, error } = await supabase
        .from("ordered_products")
        .select("*")
        .eq("uid", uid)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

// Fetch ordered products for order
export const fetchOrderedProductsByOrderId = createAsyncThunk(
  "orderedProducts/fetchOrderedProductsByOrderId",
  async (orderId: string, { rejectWithValue }) => {
    try {
      const { data, error } = await supabase
        .from("ordered_products")
        .select("*")
        .eq("order_id", orderId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

const orderedProductsSlice = createSlice({
  name: "orderedProducts",
  initialState,
  reducers: {
    clearOrderedProductsError: (state) => {
      state.error = null;
    },
    clearOrderedProducts: (state) => {
      state.orderedProducts = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrderedProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrderedProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.orderedProducts = action.payload;
      })
      .addCase(fetchOrderedProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchOrderedProductsByOrderId.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrderedProductsByOrderId.fulfilled, (state, action) => {
        state.loading = false;
        state.orderedProducts = action.payload;
      })
      .addCase(fetchOrderedProductsByOrderId.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearOrderedProductsError, clearOrderedProducts } =
  orderedProductsSlice.actions;
export default orderedProductsSlice.reducer;