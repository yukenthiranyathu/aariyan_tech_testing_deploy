import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface UserProfile {
  id: number;
  created_at: string;
  uid: string;
  first_name: string | null;
  last_name: string | null;
  email: string | null;
  phone: string | null;
  role: string | null;
  dob: string | null;
  orders: any[] | null;
  wish_list: any[] | null;
  addresses: any[] | null;
  payment_methods: any[] | null;
  profile_image: string | null;
}

interface UserState {
  profile: UserProfile | null;
  loading: boolean;
  error: string | null;
}

const initialState: UserState = {
  profile: null,
  loading: false,
  error: null,
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    // Set user profile (login or fetch user data)
    setUserProfile: (state, action: PayloadAction<UserProfile>) => {
      state.profile = action.payload;
      state.error = null;
    },

    // Update parts of user profile
    updateUserProfile: (state, action: PayloadAction<Partial<UserProfile>>) => {
      if (state.profile) {
        state.profile = { ...state.profile, ...action.payload };
      }
    },

    // Clear user profile (logout)
    clearUserProfile: (state) => {
      state.profile = null;
    },

    // Set loading state
    setUserLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },

    // Set error state
    setUserError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },

    // Clear error
    clearUserError: (state) => {
      state.error = null;
    },
  },
});

export const {
  setUserProfile,
  updateUserProfile,
  clearUserProfile,
  setUserLoading,
  setUserError,
  clearUserError,
} = userSlice.actions;

export default userSlice.reducer;
