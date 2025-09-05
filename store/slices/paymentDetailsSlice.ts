// store/slices/paymentDetailsSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { supabase } from "@/lib/supabaseClient";

interface PaymentDetail {
  id: number;
  created_at: string;
  uid: string | null;
  is_selected: boolean | null;
  card_holder_name: string | null;
  card_number: string | null;
  exp_date: string | null;
  cvv: number | null;
  card_name: string | null;
}

interface PaymentDetailsState {
  paymentMethods: PaymentDetail[];
  selectedPaymentMethod: PaymentDetail | null;
  loading: boolean;
  error: string | null;
}

const initialState: PaymentDetailsState = {
  paymentMethods: [],
  selectedPaymentMethod: null,
  loading: false,
  error: null,
};

// Fetch payment methods for user
export const fetchPaymentMethods = createAsyncThunk(
  "paymentDetails/fetchPaymentMethods",
  async (uid: string, { rejectWithValue }) => {
    try {
      const { data, error } = await supabase
        .from("payment_details")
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

// Add new payment method
export const addPaymentMethod = createAsyncThunk(
  "paymentDetails/addPaymentMethod",
  async (
    paymentMethod: Omit<PaymentDetail, "id" | "created_at">,
    { rejectWithValue }
  ) => {
    try {
      const { data, error } = await supabase
        .from("payment_details")
        .insert([paymentMethod])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

// Update payment method
export const updatePaymentMethod = createAsyncThunk(
  "paymentDetails/updatePaymentMethod",
  async (
    { id, updates }: { id: number; updates: Partial<PaymentDetail> },
    { rejectWithValue }
  ) => {
    try {
      const { data, error } = await supabase
        .from("payment_details")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

// Delete payment method
export const deletePaymentMethod = createAsyncThunk(
  "paymentDetails/deletePaymentMethod",
  async (id: number, { rejectWithValue }) => {
    try {
      const { error } = await supabase
        .from("payment_details")
        .delete()
        .eq("id", id);
      if (error) throw error;
      return id;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

const paymentDetailsSlice = createSlice({
  name: "paymentDetails",
  initialState,
  reducers: {
    setSelectedPaymentMethod: (state, action: PayloadAction<PaymentDetail | null>) => {
      state.selectedPaymentMethod = action.payload;
    },
    clearPaymentDetailsError: (state) => {
      state.error = null;
    },
    clearPaymentMethods: (state) => {
      state.paymentMethods = [];
      state.selectedPaymentMethod = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPaymentMethods.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPaymentMethods.fulfilled, (state, action) => {
        state.loading = false;
        state.paymentMethods = action.payload;
        
        // Set the selected payment method if exists
        const selected = action.payload.find((method: PaymentDetail) => method.is_selected);
        state.selectedPaymentMethod = selected || null;
      })
      .addCase(fetchPaymentMethods.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(addPaymentMethod.fulfilled, (state, action) => {
        state.paymentMethods.unshift(action.payload);
      })
      .addCase(addPaymentMethod.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      .addCase(updatePaymentMethod.fulfilled, (state, action) => {
        const index = state.paymentMethods.findIndex(
          (method) => method.id === action.payload.id
        );
        if (index !== -1) {
          state.paymentMethods[index] = action.payload;
          
          // Update selected payment method if needed
          if (action.payload.is_selected) {
            state.selectedPaymentMethod = action.payload;
          } else if (state.selectedPaymentMethod?.id === action.payload.id) {
            state.selectedPaymentMethod = null;
          }
        }
      })
      .addCase(updatePaymentMethod.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      .addCase(deletePaymentMethod.fulfilled, (state, action) => {
        state.paymentMethods = state.paymentMethods.filter(
          (method) => method.id !== action.payload
        );
        
        // Clear selected payment method if it was deleted
        if (state.selectedPaymentMethod?.id === action.payload) {
          state.selectedPaymentMethod = null;
        }
      })
      .addCase(deletePaymentMethod.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

export const {
  setSelectedPaymentMethod,
  clearPaymentDetailsError,
  clearPaymentMethods,
} = paymentDetailsSlice.actions;
export default paymentDetailsSlice.reducer;