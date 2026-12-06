import { useEffect, useState } from "react";
import { db } from "./firebase";
import { collection, addDoc, getDocs, deleteDoc, doc, onSnapshot } from "firebase/firestore";

export default function App() {
  const [plants, setPlants] = useState([]);
  const [cart, setCart] = useState([]);
  const [showAdmin, setShowAdmin] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [adminPass, setAdminPass] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ name: "", price: "", category: "Flower", description: "", image: "", stock: "10" });
  const [orderForm, setOrderForm] = useState({ name: "", phone: "", address: "" });
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Plants Live Load from Firebase
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "plants"), (snap) => {
      setPlants(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  // Orders Load for Admin
  useEffect(() => {
    if (isAdmin) {
      getDocs(collection(db, "orders")).then(snap => setOrders(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
    }
  }, [isAdmin]);

  const addPlant = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price) return alert("Name aur Price zaroori hai");
    await addDoc(collection(db, "plants"), { ...form, price: Number(form.price), stock: Number(form.stock), createdAt: new Date() });
    setForm({ name: "", price: "", category: "Flower", description: "", image: "", stock: "10" });
    alert("Plant Firebase me save ho gaya! ✅");
  };

  const deletePlant = async (id) => {
    if (confirm("Delete karna hai?")) await deleteDoc(doc(db, "plants", id));
  };

  const addToCart = (p) => setCart([...cart, p]);
  const total = cart.reduce((s, p) => s + Number(p.price), 0);

  const placeOrder = async () => {
    if (!orderForm.name || !orderForm.phone) return alert("Name aur Phone likho");
    await addDoc(collection(db, "orders"), { ...orderForm, items: cart, total, status: "pending", createdAt: new Date().toISOString() });
    alert("Order ho gaya! Hum call karenge ❤️");
    setCart([]); setShowCart(false);
    setOrderForm({ name: "", phone: "", address: "" });
  };

  const filtered = plants.filter(p => (filter === "All" || p.category === filter) && p.name?.toLowerCase().includes(search.toLowerCase()));

  const styles = {
    nav: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "15px 20px", background: "#14532d", color: "white", position: "sticky", top: 0, zIndex: 10 },
    btn: { background: "#22c55e", color: "white", border: "none", padding: "10px 18px", borderRadius: "8px", cursor: "pointer", fontWeight: "bold" },
    card: { background: "white", borderRadius: "16px", overflow: "hidden", boxShadow: "0 4px 15px rgba(0,0,0,0.1)" },
    input: { width: "100%", padding: "12px", margin: "6px 0", borderRadius: "8px", border: "1px solid #ddd", boxSizing: "border-box" }
  };

  // ADMIN LOGIN
  if (showAdmin && !isAdmin) {
    return <div style={{ maxWidth: 400, margin: "80px auto", padding: 20, textAlign: "center", background: "white", borderRadius: 16, boxShadow: "0 5px 20px rgba(0,0,0,0.1)" }}>
      <h2>🌿 Admin Login</h2><p>Password: <b>admin123</b></p>
      <input style={styles.input} type="password" placeholder="Password" value={adminPass} onChange={e => setAdminPass(e.target.value)} />
      <button style={{ ...styles.btn, width: "100%" }} onClick={() => adminPass === "admin123" ? setIsAdmin(true) : alert("Wrong Password")}>Login</button>
      <p style={{ cursor: "pointer", color: "green", marginTop: 15 }} onClick={() => setShowAdmin(false)}>← Back to Website</p>
    </div>;
  }

  // ADMIN PANEL
  if (isAdmin) {
    return <div style={{ maxWidth: 900, margin: "20px auto", padding: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><h1>Admin Panel 🌿</h1><button style={styles.btn} onClick={() => { setIsAdmin(false); setShowAdmin(false); }}>Logout</button></div>
      <div style={{ background: "white", padding: 20, borderRadius: 16, marginBottom: 20 }}>
        <h3>Add New Plant - Firebase me save hoga</h3>
        <form onSubmit={addPlant}>
          <input style={styles.input} placeholder="Plant Name - e.g. Rose Plant" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          <input style={styles.input} placeholder="Price - e.g. 250" type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
          <select style={styles.input} value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}><option>Flower</option><option>Indoor</option><option>Outdoor</option><option>Fruit</option></select>
          <input style={styles.input} placeholder="Image URL - https://..." value={form.image} onChange={e => setForm({ ...form, image: e.target.value })} />
          <input style={styles.input} placeholder="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          <input style={styles.input} placeholder="Stock" type="number" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} />
          <button style={{ ...styles.btn, width: "100%" }}>Add Plant to Firebase</button>
        </form>
      </div>
      <h3>All Plants ({plants.length})</h3>
      {plants.map(p => <div key={p.id} style={{ display: "flex", justifyContent: "space-between", background: "white", padding: 12, margin: "8px 0", borderRadius: 10, alignItems: "center" }}><span><b>{p.name}</b> - Rs {p.price} - {p.category}</span><button style={{ background: "#ef4444", color: "white", border: "none", padding: "6px 12px", borderRadius: 6, cursor: "pointer" }} onClick={() => deletePlant(p.id)}>Delete</button></div>)}
      <h3>Orders ({orders.length})</h3>
      {orders.length === 0 ? <p>Abhi koi order nahi hai</p> : orders.map(o => <div key={o.id} style={{ background: "white", padding: 15, margin: "8px 0", borderRadius: 10 }}><b>{o.name}</b> - {o.phone} - Rs {o.total}<br />{o.address}<br />Items: {o.items?.map(i => i.name).join(", ")}</div>)}
    </div>;
  }

  // WEBSITE
  return <div style={{ background: "#f0fdf4", minHeight: "100vh", fontFamily: "Arial" }}>
    <div style={styles.nav}><b style={{ fontSize: 22 }}>🌿 Paradise Nursery</b><div style={{ display: "flex", gap: 10 }}><button style={{ ...styles.btn, background: "white", color: "#14532d" }} onClick={() => setShowAdmin(true)}>Admin</button><button style={styles.btn} onClick={() => setShowCart(true)}>🛒 Cart ({cart.length})</button></div></div>
    <div style={{ textAlign: "center", padding: "40px 20px" }}><h1 style={{ fontSize: 42, margin: 5 }}>Ghar ko Banao Jannat 🌸</h1><p>Fresh Plants - Jalalpur Jattan - Cash on Delivery</p>
      <input style={{ ...styles.input, maxWidth: 400 }} placeholder="Search plant..." value={search} onChange={e => setSearch(e.target.value)} />
      <div style={{ marginTop: 15 }}>{["All", "Flower", "Indoor", "Outdoor", "Fruit"].map(c => <button key={c} onClick={() => setFilter(c)} style={{ padding: "8px 16px", margin: 4, borderRadius: 20, border: "none", cursor: "pointer", background: filter === c ? "#14532d" : "white", color: filter === c ? "white" : "black" }}>{c}</button>)}</div>
    </div>
    {loading ? <p style={{ textAlign: "center" }}>Loading plants from Firebase...</p> : filtered.length === 0 ? <div style={{ textAlign: "center", padding: 40 }}><h3>Abhi koi plant nahi hai</h3><p>Admin Panel me jaake Add Plant karo, yahan khud aa jayega.</p></div> : <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: 20, padding: 20, maxWidth: 1100, margin: "auto" }}>
      {filtered.map(p => <div key={p.id} style={styles.card}><img src={p.image || "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=500"} alt={p.name} style={{ width: "100%", height: 200, objectFit: "cover" }} /><div style={{ padding: 15 }}><span style={{ background: "#dcfce7", padding: "4px 10px", borderRadius: 20, fontSize: 12 }}>{p.category}</span><h3 style={{ margin: "10px 0 5px" }}>{p.name}</h3><p style={{ color: "#666", fontSize: 14 }}>{p.description}</p><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><b style={{ fontSize: 20, color: "#15803d" }}>Rs {p.price}</b><button style={styles.btn} onClick={() => addToCart(p)}>Add to Cart</button></div></div></div>)}
    </div>}
    {showCart && <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "center", alignItems: "center", padding: 15 }}><div style={{ background: "white", padding: 25, borderRadius: 16, width: "100%", maxWidth: 450 }}><h2>Cart - Total Rs {total}</h2>{cart.map((c, i) => <p key={i}>{c.name} - Rs {c.price}</p>)}{cart.length === 0 && <p>Cart khaali hai</p>}<input style={styles.input} placeholder="Your Name" value={orderForm.name} onChange={e => setOrderForm({ ...orderForm, name: e.target.value })} /><input style={styles.input} placeholder="Phone" value={orderForm.phone} onChange={e => setOrderForm({ ...orderForm, phone: e.target.value })} /><input style={styles.input} placeholder="Address" value={orderForm.address} onChange={e => setOrderForm({ ...orderForm, address: e.target.value })} /><button style={{ ...styles.btn, width: "100%" }} onClick={placeOrder}>Place Order - COD</button><button style={{ width: "100%", marginTop: 10, padding: 10, border: "none", background: "#eee", borderRadius: 8, cursor: "pointer" }} onClick={() => setShowCart(false)}>Close</button></div></div>}
    <div style={{ textAlign: "center", padding: 20, color: "#666" }}>📍 Jalalpur Jattan, Gujrat | 📞 0300-1234567 | Admin Password: admin123</div>
  </div>;
}