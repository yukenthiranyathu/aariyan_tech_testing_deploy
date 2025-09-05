// store/slices/authSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { supabase } from "@/lib/supabaseClient";

interface UserState {
  user: any | null;
  session: any | null;
  loading: boolean;
  error: string | null;
}

const initialState: UserState = {
  user: null,
  session: null,
  loading: false,
  error: null,
};

// Async thunk to check session
export const checkSession = createAsyncThunk(
  "auth/checkSession",
  async (_, { rejectWithValue }) => {
    try {
      const { data, error } = await supabase.auth.getSession();
      if (error) throw error;

      return {
        user: data.session?.user ?? null,
        session: data.session ?? null,
      };
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

// Async thunk to sign out
export const signOut = createAsyncThunk(
  "auth/signOut",
  async (_, { rejectWithValue }) => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      return true;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(checkSession.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        checkSession.fulfilled,
        (
          state,
          action: PayloadAction<{ user: any | null; session: any | null }>
        ) => {
          state.loading = false;
          state.user = action.payload.user;
          state.session = action.payload.session;
        }
      )
      .addCase(checkSession.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(signOut.fulfilled, (state) => {
        state.user = null;
        state.session = null;
        state.error = null;
      })
      .addCase(signOut.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

export const { clearError } = authSlice.actions;
export default authSlice.reducer;
