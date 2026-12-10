import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Search, ShoppingBag, Plus, Minus, X, ArrowRight, Star, Trash2 } from "lucide-react";

const API = import.meta.env.VITE_API_URL || "";
const money = n => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

export default function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");
  const [cart, setCart] = useState(() => { try { return JSON.parse(localStorage.getItem("shopsphere-cart") || "[]"); } catch { return []; } });
  const [cartOpen, setCartOpen] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => { axios.get(`${API}/api/products`).then(r => setProducts(r.data.products || [])).catch(() => setError("Unable to load products. Please try again.")).finally(() => setLoading(false)); }, []);
  useEffect(() => { localStorage.setItem("shopsphere-cart", JSON.stringify(cart)); }, [cart]);

  const categories = ["All", ...new Set(products.map(p => p.category))];
  const shown = useMemo(() => {
    let list = products.filter(p => (category === "All" || p.category === category) && (p.name + p.category + p.description).toLowerCase().includes(search.toLowerCase()));
    if (sort === "price-low") list.sort((a,b) => a.price-b.price);
    if (sort === "price-high") list.sort((a,b) => b.price-a.price);
    if (sort === "rating") list.sort((a,b) => b.rating-a.rating);
    return list;
  }, [products, category, search, sort]);
  const count = cart.reduce((s,p) => s+p.quantity, 0);
  const total = cart.reduce((s,p) => s+p.price*p.quantity, 0);

  function add(product) {
    setCart(old => old.some(p => p.id === product.id) ? old.map(p => p.id === product.id ? {...p, quantity:p.quantity+1} : p) : [...old, {...product, quantity:1}]);
    setNotice(product.name + " added to your bag");
    window.setTimeout(() => setNotice(""), 2000);
  }
  function quantity(id, change) { setCart(old => old.map(p => p.id === id ? {...p, quantity:p.quantity+change} : p).filter(p => p.quantity > 0)); }

  return <div className="site">
    <div className="announcement">A little something special for your everyday ✦ Free delivery above ₹1,999</div>
    <header className="header">
      <a className="logo" href="#">shop<span>sphere.</span></a>
      <nav><a href="#shop">Shop</a><a href="#story">Our story</a><a href="#footer">Contact</a></nav>
      <label className="search"><Search size={17}/><input placeholder="Search products..." value={search} onChange={e=>setSearch(e.target.value)}/></label>
      <button className="bag" onClick={()=>setCartOpen(true)}><ShoppingBag size={19}/> Bag <b>{count}</b></button>
    </header>
    <main>
      <section className="hero">
        <div><p className="eyebrow">THE EVERYDAY EDIT · 2026</p><h1>Find your<br/><em>everyday</em> favourite.</h1><p className="intro">Thoughtful little finds, useful essentials and feel-good pieces — all in one happy place.</p><a className="primary" href="#shop">Explore the collection <ArrowRight size={17}/></a><p className="note">✳ Curated for the way you live.</p></div>
        <div className="hero-art"><div className="sun"></div><div className="bag-art"><span>ss.</span><small>little things<br/>big joy</small></div><div className="flower">✿</div><div className="art-tag">MADE FOR EVERY DAY</div></div>
      </section>
      <div className="perks"><span>✦ Carefully selected</span><span>♡ Made for everyday</span><span>↗ Easy shopping</span><span>✳ Good finds, good mood</span></div>
      <section className="shop-section" id="shop">
        <div className="section-title"><div><p className="eyebrow">A FEW GOOD THINGS</p><h2>Shop the collection<span>.</span></h2><p className="muted">The pieces you'll reach for, again and again.</p></div><small>{shown.length} products</small></div>
        <div className="filters"><div className="categories">{categories.map(c=><button key={c} className={category===c?"active":""} onClick={()=>setCategory(c)}>{c}</button>)}</div><select value={sort} onChange={e=>setSort(e.target.value)} aria-label="Sort products"><option value="featured">Featured</option><option value="price-low">Price: Low to high</option><option value="price-high">Price: High to low</option><option value="rating">Top rated</option></select></div>
        {loading&&<p className="message">Gathering good things for you…</p>}{error&&<p className="message error">{error}</p>}
        {!loading&&!error&&shown.length===0&&<p className="message">No products found. Try another search.</p>}
        <div className="grid">{shown.map((p,i)=><article className="product" key={p.id}><div className="visual" style={{background:p.color}}><small>0{i+1}</small><span>{p.emoji}</span><button onClick={()=>add(p)} aria-label={"Add "+p.name+" to bag"}><Plus/></button></div><div className="meta"><span>{p.category}</span><span><Star size={13} fill="currentColor"/> {p.rating}</span></div><h3>{p.name}</h3><p className="description">{p.description}</p><div className="price"><strong>{money(p.price)}</strong><del>{money(p.oldPrice)}</del><button onClick={()=>add(p)}>Add to bag <ArrowRight size={14}/></button></div></article>)}</div>
      </section>
      <section className="story" id="story"><div className="story-icon">✳</div><div><p className="eyebrow">A LITTLE ABOUT US</p><h2>Less scrolling.<br/><em>More discovering.</em></h2><p>ShopSphere is your cheerful corner for useful, thoughtful and lovely everyday finds. We believe the little things can make an ordinary day feel a little more special.</p><a href="#shop">Find your next favourite <ArrowRight size={16}/></a></div></section>
      <section className="newsletter"><p className="eyebrow">THE GOOD THINGS CLUB</p><h2>A little joy in your inbox.</h2><p>Fresh finds and little updates, now and then.</p><a href="mailto:hello@shopsphere.example">Say hello <ArrowRight size={16}/></a></section>
    </main>
    <footer id="footer"><a className="logo" href="#">shop<span>sphere.</span></a><p>Thoughtful finds for everyday living.</p><div>© 2026 ShopSphere. Built with care.</div></footer>
    {notice&&<div className="toast">{notice}</div>}
    {cartOpen&&<div className="overlay" onClick={()=>setCartOpen(false)}><aside className="drawer" onClick={e=>e.stopPropagation()}><div className="drawer-head"><h2>Your bag ({count})</h2><button onClick={()=>setCartOpen(false)} aria-label="Close cart"><X/></button></div>{cart.length===0?<div className="empty"><div>🛍️</div><h3>Your bag is waiting.</h3><p>You haven't found your favourites yet.</p><button className="primary" onClick={()=>setCartOpen(false)}>Explore products</button></div>:<><div className="cart-items">{cart.map(p=><div className="cart-item" key={p.id}><div className="thumb" style={{background:p.color}}>{p.emoji}</div><div className="cart-info"><strong>{p.name}</strong><b>{money(p.price)}</b><div className="qty"><button onClick={()=>quantity(p.id,-1)}><Minus size={13}/></button>{p.quantity}<button onClick={()=>quantity(p.id,1)}><Plus size={13}/></button></div></div><button className="remove" onClick={()=>setCart(old=>old.filter(x=>x.id!==p.id))} aria-label="Remove item"><Trash2 size={16}/></button></div>)}</div><div className="summary"><div><span>Subtotal</span><strong>{money(total)}</strong></div><p>Shipping and taxes calculated at checkout.</p><button className="primary full" onClick={()=>{setCartOpen(false);setNotice("Demo store: checkout is not enabled yet.");}}>Continue to checkout <ArrowRight size={16}/></button></div></>}</aside></div>}
  </div>;
}