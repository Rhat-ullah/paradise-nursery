import { useEffect, useState } from "react";
import { db } from "./firebase";
import { collection, addDoc, deleteDoc, doc, onSnapshot, getDocs } from "firebase/firestore";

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
  const [orderForm, setOrderForm] = useState({ name: "", phone: "", address: "", city: "Peshawar", payment: "Cash on Delivery" });
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const WHATSAPP_NUMBER = "923231863690";
  const DISPLAY_PHONE = "0323-1863690";

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "plants"), (snap) => {
      setPlants(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (isAdmin) {
      getDocs(collection(db, "orders")).then(snap => setOrders(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
    }
  }, [isAdmin]);

  const addPlant = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price) return alert("Plant name and price are required");
    await addDoc(collection(db, "plants"), { ...form, price: Number(form.price), stock: Number(form.stock), createdAt: new Date() });
    setForm({ name: "", price: "", category: "Flower", description: "", image: "", stock: "10" });
    alert("Plant saved to Firebase successfully! ✅");
  };

  const deletePlant = async (id) => {
    if (confirm("Are you sure you want to delete this plant?")) await deleteDoc(doc(db, "plants", id));
  };

  const addToCart = (p) => {
    const exist = cart.find(c => c.id === p.id);
    if (exist) {
      setCart(cart.map(c => c.id === p.id ? { ...c, qty: c.qty + 1 } : c));
    } else {
      setCart([...cart, { ...p, qty: 1 }]);
    }
  };

  const changeQty = (id, delta) => {
    setCart(cart.map(c => c.id === id ? { ...c, qty: Math.max(1, c.qty + delta) } : c));
  };

  const removeFromCart = (id) => setCart(cart.filter(c => c.id !== id));

  const subTotal = cart.reduce((s, p) => s + Number(p.price) * p.qty, 0);
  const delivery = cart.length === 0 ? 0 : (orderForm.city === "Peshawar" ? 250 : 400);
  const total = subTotal + delivery;

  const placeOrder = async () => {
    if (!orderForm.name || !orderForm.phone || !orderForm.address) return alert("Please enter your Name, Phone and Address");
    if (cart.length === 0) return alert("Your cart is empty");
    const orderData = { ...orderForm, items: cart, subTotal, delivery, total, status: "pending", createdAt: new Date().toISOString() };
    await addDoc(collection(db, "orders"), orderData);

    const msg = `🌿 *NEW ORDER - Paradise Nursery Peshawar*%0A%0A👤 Name: ${orderForm.name}%0A📞 Phone: ${orderForm.phone}%0A📍 Address: ${orderForm.address}, ${orderForm.city}%0A💳 Payment: ${orderForm.payment}%0A%0A🛒 Items:%0A${cart.map(c => `• ${c.name} x${c.qty} - Rs ${c.price * c.qty}`).join("%0A")}%0A%0A🚚 Delivery: Rs ${delivery}%0A💰 *Total: Rs ${total}*`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, "_blank");

    alert("Order placed successfully! We will contact you soon ❤️");
    setCart([]); setShowCart(false);
    setOrderForm({ name: "", phone: "", address: "", city: "Peshawar", payment: "Cash on Delivery" });
  };

  const filtered = plants.filter(p => (filter === "All" || p.category === filter) && p.name?.toLowerCase().includes(search.toLowerCase()));

  const styles = {
    nav: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 24px", background: "linear-gradient(135deg, #14532d, #166534)", color: "white", position: "sticky", top: 0, zIndex: 10, boxShadow: "0 4px 20px rgba(0,0,0,0.15)" },
    btn: { background: "linear-gradient(135deg, #22c55e, #16a34a)", color: "white", border: "none", padding: "11px 20px", borderRadius: "10px", cursor: "pointer", fontWeight: "700", boxShadow: "0 3px 10px rgba(34,197,94,0.3)" },
    card: { background: "white", borderRadius: "20px", overflow: "hidden", boxShadow: "0 8px 25px rgba(0,0,0,0.08)", transition: "transform 0.2s" },
    input: { width: "100%", padding: "13px", margin: "6px 0", borderRadius: "10px", border: "1px solid #e2e8f0", boxSizing: "border-box", fontSize: 15 },
    badge: { background: "#dcfce7", color: "#166534", padding: "5px 12px", borderRadius: 20, fontSize: 12, fontWeight: "700" }
  };

  if (showAdmin && !isAdmin) {
    return <div style={{ maxWidth: 400, margin: "80px auto", padding: 30, textAlign: "center", background: "white", borderRadius: 20, boxShadow: "0 10px 30px rgba(0,0,0,0.1)" }}>
      <h2 style={{ fontSize: 28 }}>🌿 Admin Login</h2><p style={{ color: "#666", margin: "10px 0" }}>Welcome back to Paradise Nursery</p>
      <input style={styles.input} type="password" placeholder="Enter Admin Password" value={adminPass} onChange={e => setAdminPass(e.target.value)} />
      <button style={{ ...styles.btn, width: "100%", marginTop: 8 }} onClick={() => adminPass === "admin123" ? setIsAdmin(true) : alert("Wrong Password")}>Login to Dashboard</button>
      <p style={{ cursor: "pointer", color: "#16a34a", marginTop: 16, fontWeight: "600" }} onClick={() => setShowAdmin(false)}>← Back to Website</p>
    </div>;
  }

  if (isAdmin) {
    return <div style={{ maxWidth: 900, margin: "20px auto", padding: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><h1>Admin Dashboard 🌿</h1><button style={styles.btn} onClick={() => { setIsAdmin(false); setShowAdmin(false); }}>Logout</button></div>
      <p style={{ color: "#666", margin: "8px 0 20px" }}>Manage your plants and orders - Peshawar, KPK</p>
      <div style={{ background: "white", padding: 24, borderRadius: 20, marginBottom: 20, boxShadow: "0 8px 25px rgba(0,0,0,0.06)" }}>
        <h3>Add New Plant</h3>
        <p style={{ color: "#666", fontSize: 14, margin: "6px 0 12px" }}>This plant will appear live on your website instantly.</p>
        <form onSubmit={addPlant}>
          <input style={styles.input} placeholder="Plant Name - e.g. Rose Plant" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          <input style={styles.input} placeholder="Price - e.g. 250" type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
          <select style={styles.input} value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}><option>Flower</option><option>Indoor</option><option>Outdoor</option><option>Fruit</option></select>
          <input style={styles.input} placeholder="Image URL - https://..." value={form.image} onChange={e => setForm({ ...form, image: e.target.value })} />
          <input style={styles.input} placeholder="Short Description - e.g. Beautiful pink roses, easy to care" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          <input style={styles.input} placeholder="Stock Quantity" type="number" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} />
          <button style={{ ...styles.btn, width: "100%" }}>Add Plant to Website</button>
        </form>
      </div>
      <h3>All Plants ({plants.length})</h3>
      {plants.map(p => <div key={p.id} style={{ display: "flex", justifyContent: "space-between", background: "white", padding: 14, margin: "8px 0", borderRadius: 12, alignItems: "center" }}><span><b>{p.name}</b> - Rs {p.price} - {p.category}</span><button style={{ background: "#ef4444", color: "white", border: "none", padding: "7px 14px", borderRadius: 8, cursor: "pointer" }} onClick={() => deletePlant(p.id)}>Delete</button></div>)}
      <h3 style={{ marginTop: 24 }}>Customer Orders ({orders.length})</h3>
      {orders.length === 0 ? <p>No orders yet.</p> : orders.map(o => <div key={o.id} style={{ background: "white", padding: 16, margin: "8px 0", borderRadius: 12 }}><b>{o.name}</b> - {o.phone} - Rs {o.total} - {o.payment} - {o.city}<br />{o.address}<br />Items: {o.items?.map(i => `${i.name} x${i.qty || 1}`).join(", ")}</div>)}
    </div>;
  }

  return <div style={{ background: "linear-gradient(180deg, #f0fdf4 0%, #ffffff 100%)", minHeight: "100vh", fontFamily: "'Segoe UI', Arial, sans-serif" }}>
    <div style={styles.nav}><b style={{ fontSize: 23 }}>🌿 Paradise Nursery</b><div style={{ display: "flex", gap: 10 }}><button style={{ ...styles.btn, background: "white", color: "#14532d", boxShadow: "none" }} onClick={() => setShowAdmin(true)}>Admin</button><button style={styles.btn} onClick={() => setShowCart(true)}>🛒 Cart ({cart.reduce((s, c) => s + c.qty, 0)})</button></div></div>

    <div style={{ textAlign: "center", padding: "50px 20px 20px" }}>
      <span style={styles.badge}>✨ #1 NURSERY IN PESHAWAR</span>
      <h1 style={{ fontSize: 46, margin: "16px 0 8px", color: "#14532d", lineHeight: 1.1 }}>Make Your Home<br />A Paradise 🌸</h1>
      <p style={{ color: "#475569", fontSize: 17, maxWidth: 600, margin: "0 auto" }}>Fresh, healthy & beautiful plants delivered to your doorstep in Peshawar, KPK. Cash on Delivery available.</p>
      <div style={{ display: "flex", justifyContent: "center", gap: 12, marginTop: 20, flexWrap: "wrap" }}><span style={{ background: "white", padding: "8px 16px", borderRadius: 20, boxShadow: "0 2px 10px rgba(0,0,0,0.06)", fontSize: 14 }}>🚚 Fast Delivery</span><span style={{ background: "white", padding: "8px 16px", borderRadius: 20, boxShadow: "0 2px 10px rgba(0,0,0,0.06)", fontSize: 14 }}>🌱 100% Fresh Plants</span><span style={{ background: "white", padding: "8px 16px", borderRadius: 20, boxShadow: "0 2px 10px rgba(0,0,0,0.06)", fontSize: 14 }}>💳 COD / JazzCash / Easypaisa</span></div>
      <input style={{ ...styles.input, maxWidth: 440, marginTop: 24, borderRadius: 30, padding: "14px 20px", boxShadow: "0 4px 15px rgba(0,0,0,0.06)" }} placeholder="🔍 Search for plants - Rose, Money Plant..." value={search} onChange={e => setSearch(e.target.value)} />
      <div style={{ marginTop: 16 }}>{["All", "Flower", "Indoor", "Outdoor", "Fruit"].map(c => <button key={c} onClick={() => setFilter(c)} style={{ padding: "9px 18px", margin: 4, borderRadius: 25, border: "1px solid #e2e8f0", cursor: "pointer", background: filter === c ? "#14532d" : "white", color: filter === c ? "white" : "#334155", fontWeight: "600" }}>{c}</button>)}</div>
    </div>

    {loading ? <p style={{ textAlign: "center", padding: 40 }}>Loading fresh plants...</p> : filtered.length === 0 ? <div style={{ textAlign: "center", padding: 50 }}><h3>No plants found</h3><p style={{ color: "#666", marginTop: 8 }}>Try a different search or add plants from the Admin Panel.</p></div> : <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 22, padding: 20, maxWidth: 1150, margin: "auto" }}>
      {filtered.map(p => <div key={p.id} style={styles.card}><img src={p.image || "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=500"} alt={p.name} style={{ width: "100%", height: 210, objectFit: "cover" }} /><div style={{ padding: 18 }}><span style={styles.badge}>{p.category}</span><h3 style={{ margin: "12px 0 6px", fontSize: 19 }}>{p.name}</h3><p style={{ color: "#64748b", fontSize: 14, lineHeight: 1.5, minHeight: 42 }}>{p.description || "Fresh & healthy plant, perfect for your home and garden."}</p><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 12 }}><div><b style={{ fontSize: 22, color: "#15803d" }}>Rs {p.price}</b><div style={{ fontSize: 12, color: "#94a3b8" }}>Free care guide included</div></div><button style={styles.btn} onClick={() => addToCart(p)}>Add to Cart</button></div></div></div>)}
    </div>}

    {showCart && <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", display: "flex", justifyContent: "center", alignItems: "center", padding: 15, zIndex: 20 }}><div style={{ background: "white", padding: 26, borderRadius: 20, width: "100%", maxWidth: 490, maxHeight: "90vh", overflowY: "auto" }}><h2>Your Cart 🛒</h2><p style={{ color: "#666", fontSize: 14, margin: "6px 0 14px" }}>Review your items and place your order.</p>
      {cart.map(c => <div key={c.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #f1f5f9" }}><span><b>{c.name}</b><br /><span style={{ color: "#666", fontSize: 13 }}>Rs {c.price} x {c.qty} = Rs {c.price * c.qty}</span></span><span><button onClick={() => changeQty(c.id, -1)} style={{ padding: "5px 11px", margin: 2, cursor: "pointer", borderRadius: 6, border: "1px solid #e2e8f0", background: "white" }}>-</button><b> {c.qty} </b><button onClick={() => changeQty(c.id, 1)} style={{ padding: "5px 11px", margin: 2, cursor: "pointer", borderRadius: 6, border: "1px solid #e2e8f0", background: "white" }}>+</button><button onClick={() => removeFromCart(c.id)} style={{ padding: "5px 11px", marginLeft: 5, background: "#ef4444", color: "white", border: "none", borderRadius: 6, cursor: "pointer" }}>✕</button></span></div>)}
      {cart.length === 0 && <p>Your cart is empty. Add some beautiful plants!</p>}
      <div style={{ background: "#f8fafc", padding: 14, borderRadius: 12, marginTop: 14, fontSize: 14 }}><div style={{ display: "flex", justifyContent: "space-between" }}><span>Subtotal</span><span>Rs {subTotal}</span></div><div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}><span>Delivery ({orderForm.city})</span><span>Rs {delivery}</span></div><div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontWeight: "800", fontSize: 16 }}><span>Total</span><span>Rs {total}</span></div></div>
      <input style={styles.input} placeholder="Full Name" value={orderForm.name} onChange={e => setOrderForm({ ...orderForm, name: e.target.value })} />
      <input style={styles.input} placeholder="Phone Number - 03xx-xxxxxxx" value={orderForm.phone} onChange={e => setOrderForm({ ...orderForm, phone: e.target.value })} />
      <input style={styles.input} placeholder="Complete Address" value={orderForm.address} onChange={e => setOrderForm({ ...orderForm, address: e.target.value })} />
      <select style={styles.input} value={orderForm.city} onChange={e => setOrderForm({ ...orderForm, city: e.target.value })}><option>Peshawar</option><option>Charsadda</option><option>Mardan</option><option>Nowshera</option><option>Kohat</option><option>Other KPK</option></select>
      <label style={{ fontWeight: "700", fontSize: 14 }}>Payment Method:</label>
      <select style={styles.input} value={orderForm.payment} onChange={e => setOrderForm({ ...orderForm, payment: e.target.value })}><option>Cash on Delivery</option><option>JazzCash</option><option>Easypaisa</option></select>
      {orderForm.payment !== "Cash on Delivery" && <div style={{ background: "#fef9c3", padding: 12, borderRadius: 10, fontSize: 13, lineHeight: 1.6 }}>📱 Send <b>Rs {total}</b> via <b>{orderForm.payment}</b> to:<br /><b style={{ fontSize: 16 }}>{DISPLAY_PHONE} (Rahat Ullah)</b><br />Then send payment screenshot on WhatsApp.</div>}
      {orderForm.payment === "Cash on Delivery" && <p style={{ fontSize: 13, color: "#64748b" }}>💵 Pay cash when your plants arrive at your doorstep.</p>}
      <button style={{ ...styles.btn, width: "100%", marginTop: 10, padding: 14 }} onClick={placeOrder}>Place Order - {orderForm.payment}</button>
      <button style={{ width: "100%", marginTop: 10, padding: 11, border: "none", background: "#f1f5f9", borderRadius: 10, cursor: "pointer", fontWeight: "600" }} onClick={() => setShowCart(false)}>Continue Shopping</button></div></div>}

    <footer style={{ background: "#0f172a", color: "#cbd5e1", marginTop: 50 }}>
      <div style={{ maxWidth: 1150, margin: "auto", padding: "40px 20px 20px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 30 }}>
        <div><h3 style={{ color: "white", fontSize: 20 }}>🌿 Paradise Nursery</h3><p style={{ fontSize: 14, lineHeight: 1.7, marginTop: 10 }}>Peshawar's trusted online nursery. Fresh, healthy plants delivered to your home with love and care.</p></div>
        <div><h4 style={{ color: "white", marginBottom: 12 }}>Quick Links</h4><p style={{ fontSize: 14, lineHeight: 2 }}>Home<br />All Plants<br />Indoor Plants<br />Flower Plants</p></div>
        <div><h4 style={{ color: "white", marginBottom: 12 }}>Contact Us</h4><p style={{ fontSize: 14, lineHeight: 2 }}>📍 Peshawar, KPK, Pakistan<br />📞 {DISPLAY_PHONE}<br />💬 WhatsApp Available<br />🕒 9 AM - 9 PM (7 Days)</p></div>
        <div><h4 style={{ color: "white", marginBottom: 12 }}>Payment Methods</h4><p style={{ fontSize: 14, lineHeight: 2 }}>💵 Cash on Delivery<br />📱 JazzCash - {DISPLAY_PHONE}<br />📱 Easypaisa - {DISPLAY_PHONE}</p></div>
      </div>
      <div style={{ borderTop: "1px solid #1e293b", textAlign: "center", padding: "18px 20px", fontSize: 14 }}>
        <p>© 2026 Paradise Nursery, Peshawar. All Rights Reserved.</p>
        <p style={{ marginTop: 6, color: "#94a3b8" }}>Developed with ❤️ by <b style={{ color: "white" }}>Rahat Ullah</b></p>
      </div>
    </footer>
  </div>;
}