import React, { useEffect, useMemo, useState } from "react";
import { Link, Route, Routes, useNavigate, useParams, useLocation } from "react-router-dom";
import api from "./api";
import { ThemeContext } from "./main";

const categories = ["All", "Burger", "Pizza", "Fries", "Drinks"];

function useAuth() {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("user")) || null; } catch { return null; }
  });
  return { user, setUser };
}

function Header({ cartCount, wishCount, user, onLogout }) {
  const [open, setOpen] = useState(false);
  const { dark, setDark } = React.useContext(ThemeContext);
  const navigate = useNavigate();

  return (
    <header className="header">
      <Link to="/" className="brand">Food.<span>zone</span></Link>
      <button className="menu-toggle" onClick={() => setOpen(!open)} aria-label="Toggle menu">☰</button>
      <nav className={open ? "nav open" : "nav"}>
        <Link to="/">Home</Link>
        <a href="/#menu" onClick={() => setOpen(false)}>Menu</a>
        <Link to="/wishlist">♡ Wishlist <b>{wishCount}</b></Link>
        <Link to="/cart">🛒 Cart <b>{cartCount}</b></Link>
        {user ? (
          <div className="user-menu">
            <button className="avatar" onClick={() => setOpen(!open)}>{user.name[0].toUpperCase()}</button>
            <button className="nav-action" onClick={onLogout}>Logout</button>
          </div>
        ) : (
          <button className="nav-action" onClick={() => navigate("/login")}>Login</button>
        )}
        <button className="theme-btn" onClick={() => setDark(!dark)}>{dark ? "☀️" : "🌙"}</button>
      </nav>
    </header>
  );
}

function Footer() {
  return <footer className="footer">
    <div><h2>Food.<span>zone</span></h2><p>Fresh & delicious fast food delivered to your doorstep.</p></div>
    <div><h3>Menu</h3><a href="/#menu">Burgers</a><a href="/#menu">Pizza</a><a href="/#menu">Fries</a><a href="/#menu">Drinks</a></div>
    <div><h3>Contact</h3><p>Prayagraj, India</p><p>+91 98765 43210</p><p>myfood@gmail.com</p></div>
    <div><h3>Follow</h3><div className="social"><span>f</span><span>◎</span><span>𝕏</span><span>▶</span></div></div>
    <div className="footer-bottom">© 2026 Food.Zone | All Rights Reserved</div>
  </footer>;
}

function ProductCard({ product, onCart, onWish, wished }) {
  return <article className="product-card">
    <button className={"wish " + (wished ? "liked" : "")} onClick={() => onWish(product)} aria-label="Wishlist">
      {wished ? "♥" : "♡"}
    </button>
    <img src={product.image} alt={product.name} />
    <div className="product-content">
      <span className="pill">{product.category}</span>
      <h3>{product.name}</h3>
      <p>{product.description}</p>
      <div className="product-bottom"><strong>₹{product.price}</strong><button onClick={() => onCart(product)}>Add to Cart</button></div>
    </div>
  </article>;
}

function Home({ cart, setCart, wishlist, setWishlist, user }) {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    api.get("/products", { params: { category, search } })
      .then(r => setProducts(r.data))
      .catch(() => setError("Unable to load menu. Start the MERN server and MongoDB."))
      .finally(() => setLoading(false));
  }, [category, search]);

  const addCart = (p) => {
    const found = cart.find(x => x.productId === p._id);
    setCart(found ? cart.map(x => x.productId === p._id ? {...x, quantity: x.quantity + 1} : x) : [...cart, {productId:p._id,name:p.name,price:p.price,image:p.image,quantity:1}]);
  };

  const wish = (p) => setWishlist(wishlist.some(x => x.productId === p._id)
    ? wishlist.filter(x => x.productId !== p._id)
    : [...wishlist, {productId:p._id,name:p.name,price:p.price,image:p.image,description:p.description}]);

  return <>
    <section className="hero">
      <div className="hero-copy">
        <span className="eyebrow">UP TO 50% OFF ON FIRST ORDER</span>
        <h1>Enjoy Delicious <span>Fast Food</span> In Your Town</h1>
        <p>Fresh burgers, crispy fries, hot pizza and tasty drinks delivered to your doorstep.</p>
        <a className="primary-btn" href="#menu">Explore Menu</a>
      </div>
      <img className="hero-img" src="/images/Burger.png" alt="Burger" />
    </section>

    <section className="menu-section" id="menu">
      <div className="section-heading"><div><span className="eyebrow">OUR MENU</span><h2>Choose Your Favourite</h2></div>
        <input className="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search food..." />
      </div>
      <div className="category-bar">{categories.map(c => <button className={category===c ? "active" : ""} onClick={() => setCategory(c)} key={c}>{c}</button>)}</div>
      {error && <div className="error-box">{error}</div>}
      {loading ? <div className="loading">Loading delicious food…</div> :
        <div className="product-grid">{products.map(p => <ProductCard key={p._id} product={p} onCart={addCart} onWish={wish} wished={wishlist.some(x => x.productId === p._id)} />)}</div>}
      {!loading && !products.length && <div className="empty">No food found. Try another search.</div>}
    </section>
  </>;
}

function Auth({ mode, setUser }) {
  const [form, setForm] = useState({name:"",email:"",password:""});
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const register = mode === "register";

  const submit = async e => {
    e.preventDefault(); setError("");
    try {
      const r = await api.post(`/auth/${register ? "register" : "login"}`, form);
      localStorage.setItem("token", r.data.token);
      localStorage.setItem("user", JSON.stringify(r.data.user));
      setUser(r.data.user);
      navigate("/");
    } catch (e) { setError(e.response?.data?.message || "Something went wrong"); }
  };

  return <main className="auth-page"><form className="auth-card" onSubmit={submit}>
    <span className="eyebrow">FOODZONE ACCOUNT</span><h1>{register ? "Create Account" : "Welcome Back"}</h1>
    {register && <input required placeholder="Full name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>}
    <input required type="email" placeholder="Email address" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>
    <input required minLength="6" type="password" placeholder="Password (min 6 characters)" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/>
    {error && <div className="error-box">{error}</div>}
    <button className="primary-btn full">{register ? "Sign Up" : "Login"}</button>
    <p>{register ? "Already have an account?" : "Don't have an account?"} <Link to={register ? "/login" : "/register"}>{register ? "Login" : "Sign Up"}</Link></p>
  </form></main>;
}

function Cart({ cart, setCart, user }) {
  const navigate = useNavigate();
  const total = cart.reduce((s,x)=>s+x.price*x.quantity,0);
  const change = (id, delta) => setCart(cart.map(x=>x.productId===id ? {...x,quantity:Math.max(1,x.quantity+delta)}:x));
  return <main className="page"><div className="page-title"><h1>🛒 My Cart</h1><span>{cart.length} item(s)</span></div>
    {!cart.length ? <div className="empty-panel">Your cart is empty.<Link to="/">Explore menu</Link></div> :
    <div className="cart-layout"><div>{cart.map(x=><div className="cart-row" key={x.productId}><img src={x.image}/><div className="grow"><h3>{x.name}</h3><strong>₹{x.price}</strong></div><div className="qty"><button onClick={()=>change(x.productId,-1)}>−</button><b>{x.quantity}</b><button onClick={()=>change(x.productId,1)}>+</button></div><strong>₹{x.price*x.quantity}</strong><button className="remove" onClick={()=>setCart(cart.filter(i=>i.productId!==x.productId))}>×</button></div>)}</div>
    <aside className="summary"><h2>Order Summary</h2><p>Subtotal <b>₹{total}</b></p><p>Delivery <b>Free</b></p><hr/><h3>Total <b>₹{total}</b></h3><button className="primary-btn full" onClick={()=>user?navigate("/checkout"):navigate("/login")}>Checkout</button></aside></div>}
  </main>;
}

function Wishlist({ wishlist, setWishlist }) {
  return <main className="page"><div className="page-title"><h1>♡ My Wishlist</h1><span>{wishlist.length} saved</span></div>
    {!wishlist.length ? <div className="empty-panel">Your wishlist is empty.<Link to="/">Explore menu</Link></div> :
    <div className="product-grid">{wishlist.map(x=><article className="product-card" key={x.productId}><img src={x.image}/><div className="product-content"><h3>{x.name}</h3><p>{x.description}</p><strong>₹{x.price}</strong><button className="danger-btn full" onClick={()=>setWishlist(wishlist.filter(i=>i.productId!==x.productId))}>Remove</button></div></article>)}</div>}
  </main>;
}

function Checkout({ cart, setCart }) {
  const navigate = useNavigate();
  const [step,setStep]=useState(1);
  const [form,setForm]=useState({name:"",phone:"",email:"",address:"",city:"Prayagraj",pincode:""});
  const [paymentMethod,setPaymentMethod]=useState("cod");
  const [error,setError]=useState("");
  const total=cart.reduce((s,x)=>s+x.price*x.quantity,0);

  const continueStep=e=>{e.preventDefault(); if(Object.values(form).some(v=>!String(v).trim())) return setError("Please fill every delivery field."); setError(""); setStep(2);};
  const place=async e=>{
    e.preventDefault(); setError("");
    if(paymentMethod==="upi" && !document.getElementById("upi")?.value.trim()) return setError("Enter your UPI ID.");
    try {
      const r=await api.post("/orders",{customer:form,paymentMethod,items:cart.map(x=>({productId:x.productId,quantity:x.quantity}))});
      setCart([]); localStorage.removeItem("cart"); navigate(`/track/${r.data.orderId}`);
    } catch(e){setError(e.response?.data?.message || "Could not place order");}
  };

  if(!cart.length) return <main className="page"><div className="empty-panel">Your cart is empty.<Link to="/">Go to menu</Link></div></main>;

  return <main className="checkout page"><div className="steps-line"><span className={step>=1?"active":""}>1. Details</span><span className={step>=2?"active":""}>2. Payment</span></div>
    {error&&<div className="error-box">{error}</div>}
    {step===1 ? <form className="checkout-card" onSubmit={continueStep}><h2>Customer Details</h2><div className="form-grid">
      <input required placeholder="Full Name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/><input required placeholder="Mobile Number" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/>
      <input required type="email" placeholder="Email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/><input required placeholder="City" value={form.city} onChange={e=>setForm({...form,city:e.target.value})}/>
      <textarea required className="wide" placeholder="Delivery Address" value={form.address} onChange={e=>setForm({...form,address:e.target.value})}/><input required placeholder="Pincode" value={form.pincode} onChange={e=>setForm({...form,pincode:e.target.value})}/>
    </div><button className="primary-btn">Continue to Payment</button></form> :
    <form className="checkout-card" onSubmit={place}><h2>Payment Details</h2><div className="payment-options">{["cod","upi","card"].map(m=><label key={m}><input type="radio" name="pay" checked={paymentMethod===m} onChange={()=>setPaymentMethod(m)}/>{m==="cod"?"Cash on Delivery":m==="upi"?"UPI Payment":"Debit / Credit Card"}</label>)}</div>
      {paymentMethod==="cod"&&<p className="info">Pay securely when your order arrives.</p>}
      {paymentMethod==="upi"&&<input id="upi" required placeholder="example@upi" />}
      {paymentMethod==="card"&&<div className="form-grid"><input required placeholder="Card Number (demo only)" maxLength="19"/><input required placeholder="Cardholder Name"/><input required placeholder="MM/YY"/><input required placeholder="CVV" maxLength="3"/></div>}
      <div className="summary inline"><p>Items <b>{cart.reduce((s,x)=>s+x.quantity,0)}</b></p><h3>Total <b>₹{total}</b></h3></div>
      <button className="primary-btn">Pay & Place Order</button></form>}
  </main>;
}

function Track({ user }) {
  const { orderId } = useParams();
  const [order,setOrder]=useState(null);
  const [error,setError]=useState("");
  useEffect(()=>{api.get(`/orders/${orderId}`).then(r=>setOrder(r.data)).catch(e=>setError(e.response?.data?.message||"Order not found"));},[orderId]);
  const statusIndex={placed:0,preparing:1,out_for_delivery:2,delivered:3};
  if(error) return <main className="page"><div className="error-box">{error}</div></main>;
  if(!order) return <main className="page"><div className="loading">Loading order…</div></main>;
  const idx=statusIndex[order.status]??0;
  const steps=[["✓","Order Placed"],["👨‍🍳","Preparing"],["🚚","Out For Delivery"],["🎉","Delivered"]];
  return <main className="track page"><div className="track-card"><span className="eyebrow">ORDER TRACKING</span><h1>#{order.orderId}</h1><p>Customer: {order.customer.name}</p><p>Total: <b>₹{order.total}</b></p><div className="track-line"><div style={{width:`${(idx/3)*100}%`}}/></div><div className="track-steps">{steps.map((s,i)=><div className={i<=idx?"track-step active":"track-step"} key={s[1]}><span>{s[0]}</span><b>{s[1]}</b></div>)}</div><Link className="primary-btn" to="/">Continue Shopping</Link></div></main>;
}

export default function App(){
  const {user,setUser}=useAuth();
  const [cart,setCart]=useState(()=>{try{return JSON.parse(localStorage.getItem("cart"))||[]}catch{return[]}});
  const [wishlist,setWishlist]=useState(()=>{try{return JSON.parse(localStorage.getItem("wishlist"))||[]}catch{return[]}});
  useEffect(()=>localStorage.setItem("cart",JSON.stringify(cart)),[cart]);
  useEffect(()=>localStorage.setItem("wishlist",JSON.stringify(wishlist)),[wishlist]);

  const logout=()=>{localStorage.removeItem("token");localStorage.removeItem("user");setUser(null);};
  const location=useLocation();
  const hideFooter=location.pathname.startsWith("/checkout")||location.pathname.startsWith("/track");

  return <div className="app">
    <Header cartCount={cart.reduce((s,x)=>s+x.quantity,0)} wishCount={wishlist.length} user={user} onLogout={logout}/>
    <Routes>
      <Route path="/" element={<Home cart={cart} setCart={setCart} wishlist={wishlist} setWishlist={setWishlist} user={user}/>}/>
      <Route path="/login" element={<Auth mode="login" setUser={setUser}/>}/>
      <Route path="/register" element={<Auth mode="register" setUser={setUser}/>}/>
      <Route path="/cart" element={<Cart cart={cart} setCart={setCart} user={user}/>}/>
      <Route path="/wishlist" element={<Wishlist wishlist={wishlist} setWishlist={setWishlist}/>}/>
      <Route path="/checkout" element={<Checkout cart={cart} setCart={setCart}/>}/>
      <Route path="/track/:orderId" element={<Track user={user}/>}/>
      <Route path="*" element={<main className="page empty-panel"><h1>404</h1><Link to="/">Go Home</Link></main>}/>
    </Routes>
    {!hideFooter&&<Footer/>}
  </div>;
}
