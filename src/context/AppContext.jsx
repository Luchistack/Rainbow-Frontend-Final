import { createContext, useContext, useMemo, useState } from "react";
import { PRODUCTS } from "../data/constants";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [toast, setToast] = useState("");
  const [products, setProducts] = useState(PRODUCTS);

  const [laundryOrders, setLaundryOrders] = useState([
    {
      id: "LND-4821",
      clothType: "regular",
      weight: 4,
      qty: 1,
      level: "washfold",
      fulfilment: "pickup",
      address: "12 Palm Ave, Maryland",
      date: "2026-08-09",
      time: "10:00",
      payment: "paystack",
      total: 4200,
      status: "Washing",
    },
    {
      id: "LND-3390",
      clothType: "bedding",
      weight: 6,
      qty: 1,
      level: "washiron",
      fulfilment: "dropoff",
      address: "",
      date: "",
      time: "",
      payment: "bank",
      total: 10500,
      status: "Ready",
    },
  ]);

  const [bookings, setBookings] = useState([
    {
      id: "CLN-7712",
      service: "Home Cleaning",
      size: "2–3 Bedroom",
      date: "2026-08-12",
      time: "09:00",
      address: "5 Adisa Close, Maryland",
      price: 20000,
      payType: "deposit",
      payable: 6000,
      status: "Confirmed",
    },
  ]);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3200);
  };

  const cartCount = useMemo(() => cart.reduce((s, i) => s + i.qty, 0), [cart]);

  const value = {
    cart, setCart, cartCount,
    toast, notify,
    products, setProducts,
    laundryOrders, setLaundryOrders,
    bookings, setBookings,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
