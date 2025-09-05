import {
  combineReducers,
  configureStore,
  Reducer,
  UnknownAction,
} from "@reduxjs/toolkit";
import {
  persistCombineReducers,
  persistReducer,
  persistStore,
} from "redux-persist";
// import storage from "redux-persist/lib/storage";
import { PersistPartial } from "redux-persist/es/persistReducer";
import cartSlice from "./slices/cartSlice";
import authSlice from "./slices/authSlice";
import orderSlice from "./slices/orderSlice";
import addressSlice from "./slices/addressSlice";
import categorySlice from "./slices/categorySlice";
import createWebStorage from "redux-persist/lib/storage/createWebStorage";

const createNoopStorage = () => {
  return {
    getItem(_key: any) {
      return Promise.resolve(null);
    },
    setItem(_key: any, value: any) {
      return Promise.resolve(value);
    },
    removeItem(_key: any) {
      return Promise.resolve();
    },
  };
};

const storage =
  typeof window !== "undefined"
    ? createWebStorage("local")
    : createNoopStorage();

const persistConfig = {
  key: "root",
  storage: storage,
};

const rootReducer = combineReducers({
  cartSlice,
  authSlice,
  orderSlice,
  addressSlice,
  categorySlice,
  
});

type RootReducerType = ReturnType<typeof rootReducer>;
type PersistedState = RootReducerType & PersistPartial;
const PersistedReducer: Reducer<PersistedState> = persistReducer(
  persistConfig,
  rootReducer
);

export const makeStore = () => {
  const isServer = typeof window === "undefined";

  // Create the store without persistence on the server side
  const store = configureStore({
    reducer: isServer
      ? rootReducer
      : (PersistedReducer as Reducer<RootReducerType | PersistedState>),
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: false,
      }),
  });

  // Add persistor to the store only on the client side
  // if (!isServer) {
  //   (store as any).persistor = persistStore(store);
  // }

  if (typeof window !== "undefined") {
    (store as any).persistor = persistStore(store);
  }

  return store;
};

// Infer the type of makeStore
export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
export const persistor = persistStore(makeStore());
