// store/slices/orderSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

// Interfaces for local state management
export interface Address {
  id: number;
  created_at?: string;
  uid?: string;
  type?: string;
  is_selected?: boolean;
  postal_code?: number;
  city?: string;
  phone?: string;
  province?: string;
  address_line_one?: string;
  address_line_two?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
}

export interface OrderedProduct {
  id?: number;
  name?: string;
  price?: number;
  description?: string;
  category?: string;
  product_id?: string;
  quantity?: number;
  images?: any[];
  // Include other product properties as needed for display
}

export interface Order {
  id: string;
  created_at: any;
  uid?: string;
  status?:{
    value:string,
    date?:string
  }[];
  sub_total?: number;
  total?: number;
  delivery_fee?: number;
  delivery_type?: string;
  payment_method?: string;
  selected_payment_details?: number;
  ordered_products?: OrderedProduct[];
  address?: number;
  order_notes?: string;
}

interface OrderState {
  orders: Order[];
  currentOrder: Order | null;
  loading: boolean;
  error: string | null;
}

const initialState: OrderState = {
  orders: [],
  currentOrder: null,
  loading: false,
  error: null,
};

const orderSlice = createSlice({
  name: "orders",
  initialState,
  reducers: {
    // Add a new order
    addOrder: (state, action: PayloadAction<Order>) => {
      state.orders.push(action.payload);
    },

    // Set current order for viewing details
    setCurrentOrder: (state, action: PayloadAction<Order | null>) => {
      state.currentOrder = action.payload;
    },

    // Update order status
    // updateOrderStatus: (
    //   state,
    //   action: PayloadAction<{ orderId: string; status: Order["status"] }>
    // ) => {
    //   const order = state.orders.find(
    //     (order) => order.id === action.payload.orderId
    //   );
    //   if (order) {
    //     order.status = action.payload.status;
    //   }
    //   if (state.currentOrder?.id === action.payload.orderId) {
    //     state.currentOrder.status = action.payload.status;
    //   }
    // },

    // Update order details
    updateOrder: (
      state,
      action: PayloadAction<Partial<Order> & { id: string }>
    ) => {

      console.log("action.payload", action.payload);
      console.log("state.orders", state.orders);
      
      
      
      const orderIndex = state.orders.findIndex(
        (order) => order.id === action.payload.id
      );

      if (orderIndex !== -1) {
        state.orders[orderIndex] = {
          ...state.orders[orderIndex],
          ...action.payload,
        };
      }
      if (state.currentOrder?.id === action.payload.id) {
        state.currentOrder = { ...state.currentOrder, ...action.payload };
      }
    },

    // Remove order
    removeOrder: (state, action: PayloadAction<string>) => {
      state.orders = state.orders.filter(
        (order) => order.id !== action.payload
      );
      if (state.currentOrder?.id === action.payload) {
        state.currentOrder = null;
      }
    },

    // Clear all orders
    clearOrders: (state) => {
      state.orders = [];
      state.currentOrder = null;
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
  addOrder,
  setCurrentOrder,
  // updateOrderStatus,
  updateOrder,
  removeOrder,
  clearOrders,
  setLoading,
  setError,
  clearError,
} = orderSlice.actions;

export default orderSlice.reducer;
