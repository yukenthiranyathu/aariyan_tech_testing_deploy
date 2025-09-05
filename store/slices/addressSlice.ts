// store/slices/addressSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface Address {
  id: number;
  created_at?: string;
  type?: string;
  uid?: string;
  is_selected?: boolean;
  postal_code?: string;
  city?: string;
  phone?: string;
  province?: string;
  address_line_one?: string;
  address_line_two?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
}

interface AddressState {
  addresses: Address[];
  selectedAddress: Address | null;
  loading: boolean;
  error: string | null;
}

const initialState: AddressState = {
  addresses: [],
  selectedAddress: null,
  loading: false,
  error: null,
};

const addressSlice = createSlice({
  name: "addresses",
  initialState,
  reducers: {
    // Add a new address
    addAddress: (state, action: PayloadAction<Address>) => {
      state.addresses.push(action.payload);
    },
    
    // Set multiple addresses (for initial load)
    setAddresses: (state, action: PayloadAction<Address[]>) => {
      state.addresses = action.payload;
      
      // Auto-select the first selected address if exists
      const selected = action.payload.find(addr => addr.is_selected);
      if (selected) {
        state.selectedAddress = selected;
      }
    },
    
    // Update an existing address
    updateAddress: (state, action: PayloadAction<Partial<Address> & { id: number }>) => {
      console.log("action.payload", action.payload);
      
      const index = state.addresses.findIndex(addr => addr.id === action.payload.id);
      if (index !== -1) {
        state.addresses[index] = { ...state.addresses[index], ...action.payload };
        
        // If this address is selected, update selectedAddress too
        if (state.selectedAddress?.id === action.payload.id) {
          state.selectedAddress = { ...state.selectedAddress, ...action.payload };
        }
      }
    },
    
    // Remove an address
    removeAddress: (state, action: PayloadAction<number>) => {
      state.addresses = state.addresses.filter(addr => addr.id !== action.payload);
      
      // If removed address was selected, clear selection
      if (state.selectedAddress?.id === action.payload) {
        state.selectedAddress = null;
      }
    },
    
    // Select an address (set as primary/default)
    selectAddress: (state, action: PayloadAction<number>) => {
      // First, unselect all addresses
      state.addresses = state.addresses.map(addr => ({
        ...addr,
        is_selected: addr.id === action.payload
      }));
      
      // Then set the selected address
      const selected = state.addresses.find(addr => addr.id === action.payload);
      if (selected) {
        state.selectedAddress = selected;
      }
    },
    
    // Set selected address directly
    setSelectedAddress: (state, action: PayloadAction<Address | null>) => {
      state.selectedAddress = action.payload;
      
      // Also update the is_selected flag in addresses array
      if (action.payload) {
        state.addresses = state.addresses.map(addr => ({
          ...addr,
          is_selected: addr.id === action.payload?.id
        }));
      }
    },
    
    // Clear all addresses
    clearAddresses: (state) => {
      state.addresses = [];
      state.selectedAddress = null;
    },
    
    // Set loading state
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    
    // Set error
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    
    // Clear error
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  addAddress,
  setAddresses,
  updateAddress,
  removeAddress,
  selectAddress,
  setSelectedAddress,
  clearAddresses,
  setLoading,
  setError,
  clearError,
} = addressSlice.actions;

export default addressSlice.reducer;