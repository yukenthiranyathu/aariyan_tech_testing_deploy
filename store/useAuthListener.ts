// // hooks/useAuthListener.ts
// 'use client';
// import { useEffect } from "react";
// import { useDispatch, useSelector } from "react-redux";
// import { AppDispatch, RootState } from "@/store/store";
// import { checkSession } from "@/store/slices/authSlice";
// import {
//   fetchUserProfile,
//   clearUserProfile,
// } from "@/store/slices/userSlice";
// import {
//   fetchAddresses,
//   clearAddresses,
// } from "@/store/slices/addressesSlice";
// import { clearCart } from "@/store/slices/cartSlice";
// import { fetchOrders, clearOrders } from "@/store/slices/ordersSlice";
// import {
//   fetchPaymentMethods,
//   clearPaymentMethods,
// } from "@/store/slices/paymentDetailsSlice";
// import {
//   fetchWishlist,
//   clearWishlist,
// } from "@/store/slices/wishlistSlice";
// import {
//   fetchOrderedProducts,
//   clearOrderedProducts,
// } from "@/store/slices/orderedProductsSlice";

// export const useAuthListener = () => {
//   const dispatch = useDispatch<AppDispatch>();
//   const { user, session } = useSelector((state: RootState) => state.auth);

//   useEffect(() => {
//     // Check session on mount
//     dispatch(checkSession());
//   }, [dispatch]);

//   useEffect(() => {
//     if (user && session) {
//       const uid = user.id;
      
//       // Fetch all user data
//       dispatch(fetchUserProfile(uid));
//       dispatch(fetchAddresses(uid));
//       dispatch(fetchOrders(uid));
//       dispatch(fetchPaymentMethods(uid));
//       dispatch(fetchWishlist(uid));
//       dispatch(fetchOrderedProducts(uid));
//     } else {
//       // Clear all user data when logged out
//       dispatch(clearUserProfile());
//       dispatch(clearAddresses());
//       dispatch(clearCart());
//       dispatch(clearOrders());
//       dispatch(clearPaymentMethods());
//       dispatch(clearWishlist());
//       dispatch(clearOrderedProducts());
//     }
//   }, [user, session, dispatch]);
// };