import { useState } from "react";
import { Lock, LayoutDashboard, Truck, Calendar, Package, Plus } from "lucide-react";
import { CLOTHING_RATES, LAUNDRY_SERVICE_LEVELS, TRACK_STAGES } from "../data/constants";
import { money } from "../utils/format";
import { useApp } from "../context/AppContext";

const MIN_UNIT = 5;
const RESTOCK_STEP = 5;

export default function Admin() {
  const { laundryOrders, setLaundryOrders, bookings, products, setProducts } = useApp();
  const [loggedIn, setLoggedIn] = useState(false);
  const [tab, setTab] = useState("orders");
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");

  const [newName, setNewName] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newStock, setNewStock] = useState(MIN_UNIT);
  const [newStatus, setNewStatus] = useState("Active");

  if (!loggedIn) {
    return (
      <div className="rw-section">
        <div className="rw-login-box">
          <Lock size={28} color="var(--blue)" style={{ marginBottom: 10 }} />
          <h2 style={{ fontSize: 20, marginBottom: 6 }}>Staff Login</h2>
          <p style={{ color: "var(--ink-soft)", fontSize: 14, marginBottom: 18 }}>
            Access the Rainbow Wash admin dashboard.
          </p>
          <div className="rw-field" style={{ textAlign: "left" }}>
            <label>Username</label>
            <input value={user} onChange={(e) => setUser(e.target.value)} placeholder="staff username" />
          </div>
          <div className="rw-field" style={{ textAlign: "left" }}>
            <label>Password</label>
            <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} placeholder="••••••••" />
          </div>
          <button className="rw-btn rw-btn-primary" style={{ width: "100%", justifyContent: "center", marginTop: 6 }} onClick={() => setLoggedIn(true)}>
            Log in
          </button>
          <p style={{ fontSize: 12.5, color: "var(--ink-soft)", marginTop: 12 }}>
            Demo mode — any details will log you in. Real authentication connects once the backend is live.
          </p>
        </div>
      </div>
    );
  }

  const revenue = laundryOrders.reduce((s, o) => s + o.total, 0) + bookings.reduce((s, b) => s + b.payable, 0);
  const lowStock = products.filter((p) => p.stock <= 5).length;

  const updateOrderStatus = (id, status) => setLaundryOrders((os) => os.map((o) => (o.id === id ? { ...o, status } : o)));
  const updateWeight = (id, weight) => setLaundryOrders((os) => os.map((o) => (o.id === id ? { ...o, weight: Number(weight) } : o)));
  const restock = (id) => setProducts((ps) => ps.map((p) => (p.id === id ? { ...p, stock: p.stock + RESTOCK_STEP } : p)));
  const updateProductField = (id, field, value) => setProducts((ps) => ps.map((p) => (p.id === id ? { ...p, [field]: value } : p)));

  const addProduct = () => {
    if (!newName.trim() || !newPrice) return;
    const id = "p" + Date.now();
    setProducts((ps) => [
      ...ps,
      {
        id,
        name: newName.trim(),
        price: Math.max(0, Number(newPrice)),
        stock: Math.max(MIN_UNIT, Number(newStock) || MIN_UNIT),
        status: newStatus,
      },
    ]);
    setNewName("");
    setNewPrice("");
    setNewStock(MIN_UNIT);
    setNewStatus("Active");
  };

  return (
    <div className="rw-admin-shell">
      <div className="rw-admin-side">
        <button className={tab === "overview" ? "active" : ""} onClick={() => setTab("overview")}><LayoutDashboard size={16} /> Overview</button>
        <button className={tab === "orders" ? "active" : ""} onClick={() => setTab("orders")}><Truck size={16} /> Laundry Orders</button>
        <button className={tab === "bookings" ? "active" : ""} onClick={() => setTab("bookings")}><Calendar size={16} /> Cleaning Bookings</button>
        <button className={tab === "inventory" ? "active" : ""} onClick={() => setTab("inventory")}><Package size={16} /> Inventory</button>
      </div>

      <div className="rw-admin-main">
        {tab === "overview" && (
          <div>
            <h2 style={{ marginBottom: 20 }}>Overview</h2>
            <div className="rw-stat-grid">
              <div className="rw-stat-card"><b>{laundryOrders.length}</b><span>Laundry orders</span></div>
              <div className="rw-stat-card"><b>{bookings.length}</b><span>Cleaning bookings</span></div>
              <div className="rw-stat-card"><b>{money(revenue)}</b><span>Revenue (this session)</span></div>
              <div className="rw-stat-card" style={{ background: lowStock ? "#fdece9" : "var(--ice)" }}>
                <b style={{ color: lowStock ? "var(--bad)" : "var(--navy)" }}>{lowStock}</b>
                <span>Low-stock products</span>
              </div>
            </div>
            <p style={{ color: "var(--ink-soft)", fontSize: 14.5 }}>
              This dashboard runs on demo data for the frontend build. Once the Java backend is connected, these
              numbers will reflect real orders, bookings and stock levels.
            </p>
          </div>
        )}

        {tab === "orders" && (
          <div>
            <h2 style={{ marginBottom: 20 }}>Laundry Orders</h2>
            <table className="rw-table">
              <thead><tr><th>Ref</th><th>Type</th><th>Weight</th><th>Service</th><th>Total</th><th>Status</th></tr></thead>
              <tbody>
                {laundryOrders.map((o) => (
                  <tr key={o.id}>
                    <td className="mono">{o.id}</td>
                    <td>{CLOTHING_RATES.find((c) => c.id === o.clothType)?.label}</td>
                    <td>
                      <input type="number" step="0.5" style={{ width: 72, padding: "6px 8px" }} value={o.weight} onChange={(e) => updateWeight(o.id, e.target.value)} /> kg
                    </td>
                    <td>{LAUNDRY_SERVICE_LEVELS.find((l) => l.id === o.level)?.label}</td>
                    <td>{money(o.total)}</td>
                    <td>
                      <select className="rw-status-select" value={o.status} onChange={(e) => updateOrderStatus(o.id, e.target.value)}>
                        {TRACK_STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "bookings" && (
          <div>
            <h2 style={{ marginBottom: 20 }}>Cleaning Bookings</h2>
            <table className="rw-table">
              <thead><tr><th>Ref</th><th>Service</th><th>Size</th><th>Date</th><th>Paid</th><th>Status</th></tr></thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td className="mono">{b.id}</td>
                    <td>{b.service}</td>
                    <td>{b.size}</td>
                    <td>{b.date || "—"} {b.time}</td>
                    <td>{money(b.payable)} {b.payType === "deposit" && <span style={{ color: "var(--warn)", fontSize: 12 }}>(deposit)</span>}</td>
                    <td><span className="rw-stock-badge rw-stock-ok">{b.status}</span></td>
                  </tr>
                ))}
                {bookings.length === 0 && (
                  <tr><td colSpan={6} style={{ color: "var(--ink-soft)", textAlign: "center", padding: 20 }}>No bookings yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {tab === "inventory" && (
          <div>
            <div className="rw-admin-panel-head">
              <h2>Inventory</h2>
            </div>

            <div className="rw-add-product-form">
              <div>
                <label>Product name</label>
                <input placeholder="e.g. Bleach 1L" value={newName} onChange={(e) => setNewName(e.target.value)} />
              </div>
              <div>
                <label>Price (₦)</label>
                <input type="number" min="0" placeholder="2500" value={newPrice} onChange={(e) => setNewPrice(e.target.value)} />
              </div>
              <div>
                <label>Stock (units)</label>
                <input type="number" min={MIN_UNIT} step="1" value={newStock} onChange={(e) => setNewStock(e.target.value)} />
              </div>
              <div>
                <label>Status</label>
                <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
              <button className="rw-btn rw-btn-primary" onClick={addProduct}><Plus size={15} /> Add Product</button>
            </div>
            <p style={{ fontSize: 13, color: "var(--ink-soft)", marginTop: -14, marginBottom: 20 }}>
              New stock always starts at {MIN_UNIT} units or more — the field won't accept less.
            </p>

            <table className="rw-table">
              <thead><tr><th>Product</th><th>Price</th><th>Stock</th><th>Status</th><th>Stock level</th><th></th></tr></thead>
              <tbody>
                {products.map((p) => {
                  const low = p.stock <= 5;
                  return (
                    <tr key={p.id}>
                      <td>{p.name}</td>
                      <td>{money(p.price)}</td>
                      <td>
                        <input
                          type="number"
                          min={MIN_UNIT}
                          style={{ width: 74, padding: "6px 8px" }}
                          value={p.stock}
                          onChange={(e) => updateProductField(p.id, "stock", Math.max(MIN_UNIT, Number(e.target.value) || MIN_UNIT))}
                        />
                      </td>
                      <td>
                        <select className="rw-status-select" value={p.status || "Active"} onChange={(e) => updateProductField(p.id, "status", e.target.value)}>
                          <option value="Active">Active</option>
                          <option value="Inactive">Inactive</option>
                        </select>
                      </td>
                      <td><span className={`rw-stock-badge ${low ? "rw-stock-low" : "rw-stock-ok"}`}>{low ? "Restock needed" : "Healthy"}</span></td>
                      <td>{low && <button className="rw-btn rw-btn-ghost rw-btn-sm" onClick={() => restock(p.id)}>+{RESTOCK_STEP} units</button>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
