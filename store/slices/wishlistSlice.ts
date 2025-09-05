// store/slices/wishlistSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { supabase } from "@/lib/supabaseClient";

interface WishlistItem {
  id: string;
  added_at: string;
}

interface Wishlist {
  id: number;
  created_at: string;
  uid: string | null;
  products: WishlistItem[] | null;
}

interface WishlistState {
  wishlist: Wishlist | null;
  loading: boolean;
  error: string | null;
}

const initialState: WishlistState = {
  wishlist: null,
  loading: false,
  error: null,
};

// Fetch user wishlist
export const fetchWishlist = createAsyncThunk(
  "wishlist/fetchWishlist",
  async (uid: string, { rejectWithValue }) => {
    try {
      const { data, error } = await supabase
        .from("whish_list")
        .select("*")
        .eq("uid", uid)
        .maybeSingle();

      if (error) throw error;
      return data || { uid, products: [] };
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

// Update wishlist
export const updateWishlist = createAsyncThunk(
  "wishlist/updateWishlist",
  async (
    { uid, products }: { uid: string; products: WishlistItem[] },
    { rejectWithValue }
  ) => {
    try {
      // Check if wishlist exists
      const { data: existingWishlist } = await supabase
        .from("whish_list")
        .select("id")
        .eq("uid", uid)
        .maybeSingle();

      let result;
      if (existingWishlist) {
        // Update existing wishlist
        const { data, error } = await supabase
          .from("whish_list")
          .update({ products })
          .eq("uid", uid)
          .select()
          .single();

        if (error) throw error;
        result = data;
      } else {
        // Create new wishlist
        const { data, error } = await supabase
          .from("whish_list")
          .insert([{ uid, products }])
          .select()
          .single();

        if (error) throw error;
        result = data;
      }

      return result;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,
  reducers: {
    clearWishlistError: (state) => {
      state.error = null;
    },
    clearWishlist: (state) => {
      state.wishlist = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlist.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.loading = false;
        state.wishlist = action.payload;
      })
      .addCase(fetchWishlist.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(updateWishlist.fulfilled, (state, action) => {
        state.wishlist = action.payload;
      })
      .addCase(updateWishlist.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

export const { clearWishlistError, clearWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;