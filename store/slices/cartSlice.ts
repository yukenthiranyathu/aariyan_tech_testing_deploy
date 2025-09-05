// store/slices/cartSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface CartItem {
  id: string;
  quantity: number;
  // Add any other product properties you need
}

interface CartState {
  items: CartItem[];
  loading: boolean;
  error: string | null;
}

const initialState: CartState = {
  items: [],
  loading: false,
  error: null,
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    // Add item to cart or increment quantity if already exists
    addToCart: (state, action: PayloadAction<CartItem>) => {
      const existingItem = state.items.find(item => item.id === action.payload.id);
      
      if (existingItem) {
        existingItem.quantity += action.payload.quantity || 1;
      } else {
        state.items.push({ 
          ...action.payload, 
          quantity: action.payload.quantity || 1 
        });
      }
    },
    
    // Remove item from cart completely
    removeFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(item => item.id !== action.payload);
    },
    
    // Update quantity of a specific item
    updateCartItemQuantity: (state, action: PayloadAction<{ id: string; quantity: number }>) => {
      const item = state.items.find(item => item.id === action.payload.id);
      if (item) {
        item.quantity = action.payload.quantity;
        
        // Remove item if quantity is zero or negative
        if (item.quantity <= 0) {
          state.items = state.items.filter(cartItem => cartItem.id !== action.payload.id);
        }
      }
    },
    
    // Clear all items from cart
    clearCart: (state) => {
      state.items = [];
    },
    
    // Replace entire cart with new items
    replaceCart: (state, action: PayloadAction<CartItem[]>) => {
      state.items = action.payload;
    },
    
    // Clear any error messages
    clearCartError: (state) => {
      state.error = null;
    },
  },
});

export const { 
  addToCart, 
  removeFromCart, 
  updateCartItemQuantity, 
  clearCart, 
  replaceCart,
  clearCartError 
} = cartSlice.actions;

export default cartSlice.reducer;