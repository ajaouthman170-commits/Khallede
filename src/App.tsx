import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronDown, Heart,
  Instagram, Menu, Minus, Plus, Search, ShoppingBag, SlidersHorizontal, Trash2, X,
} from "lucide-react";
import {
  deleteProduct, fetchProducts, formatPrice, initialProducts, saveProduct, supabase,
  type Category, type Product,
} from "./lib/catalog";

type BagItem = { product: Product; size: string; color: string; quantity: number };
type Panel = "cart" | "product" | "admin" | null;
type ProductFilter = "all" | "Bestseller" | "New" | "Sale" | "Trending";
const WA_NUMBER = "2348107313510";

const waLink = (message: string) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;
const getBag = (): BagItem[] => {
  try { return JSON.parse(localStorage.getItem("khadelle-bag") ?? "[]") as BagItem[]; }
  catch { return []; }
};

function App() {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [bag, setBag] = useState<BagItem[]>(getBag);
  const [wishlist, setWishlist] = useState<string[]>(() => JSON.parse(localStorage.getItem("khadelle-wishlist") ?? "[]") as string[]);
  const [wishlistOnly, setWishlistOnly] = useState(false);
  const [productFilter, setProductFilter] = useState<ProductFilter>("all");
  const [priceFilter, setPriceFilter] = useState("all");
  const [activeCategory, setActiveCategory] = useState<Category | "All">("All");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");
  const [panel, setPanel] = useState<Panel>(null);
  const [selected, setSelected] = useState<Product | null>(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [toast, setToast] = useState("");
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    fetchProducts().then(setProducts).catch((error: Error) => setLoadError(`We couldn't refresh the collection: ${error.message}`));
  }, []);
  useEffect(() => { localStorage.setItem("khadelle-bag", JSON.stringify(bag)); }, [bag]);
  useEffect(() => { localStorage.setItem("khadelle-wishlist", JSON.stringify(wishlist)); }, [wishlist]);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const visibleProducts = useMemo(() => {
    const filtered = products.filter((p) =>
      (activeCategory === "All" || p.category === activeCategory)
      && `${p.name} ${p.subcategory} ${p.category}`.toLowerCase().includes(query.toLowerCase())
      && (!wishlistOnly || wishlist.includes(p.id))
      && (priceFilter === "all" || (priceFilter === "under40" && p.price < 40000) || (priceFilter === "40to60" && p.price >= 40000 && p.price <= 60000) || (priceFilter === "over60" && p.price > 60000)),
    );
    const edited = filtered.filter((p) => productFilter === "all" || (productFilter === "Trending" ? p.label === "Bestseller" || p.label === "New" : p.label === productFilter));
    if (sort === "low") edited.sort((a, b) => a.price - b.price);
    if (sort === "high") edited.sort((a, b) => b.price - a.price);
    if (sort === "new") edited.sort((a, b) => Number(b.label === "New") - Number(a.label === "New"));
    return edited;
  }, [products, activeCategory, query, sort, wishlist, wishlistOnly, productFilter, priceFilter]);
  const bagCount = bag.reduce((total, item) => total + item.quantity, 0);
  const bagTotal = bag.reduce((total, item) => total + item.product.price * item.quantity, 0);

  const showCategory = (category: Category | "All") => {
    setActiveCategory(category);
    setWishlistOnly(false);
    setProductFilter("all");
    setPriceFilter("all");
    setMobileMenu(false);
    document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
  };
  const addToBag = (product: Product, size: string, color: string, quantity = 1) => {
    setBag((current) => {
      const found = current.find((item) => item.product.id === product.id && item.size === size && item.color === color);
      return found
        ? current.map((item) => item === found ? { ...item, quantity: Math.min(item.quantity + quantity, Math.max(product.stock, 1)) } : item)
        : [...current, { product, size, color, quantity: Math.min(quantity, Math.max(product.stock, 1)) }];
    });
    setToast("Added to your bag");
  };
  const toggleWishlist = (id: string) => setWishlist((current) => current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id]);
  const orderSingle = (item: BagItem) => {
    const message = `Hello KHADELLE! I would like to place an order.\n\nProduct: ${item.product.name}\nPrice: ${formatPrice(item.product.price)}\nSize: ${item.size}\nColour: ${item.color}\nQuantity: ${item.quantity}\n\nPlease provide information about availability and delivery.`;
    window.open(waLink(message), "_blank", "noopener,noreferrer");
  };
  const orderBag = () => {
    if (!bag.length) return;
    const lines = bag.map((item, index) =>
      `${index + 1}. ${item.product.name}\n   Price: ${formatPrice(item.product.price)}\n   Size: ${item.size}\n   Colour: ${item.color}\n   Quantity: ${item.quantity}`,
    ).join("\n\n");
    const message = `Hello KHADELLE! I want to place an order.\n\nMY ORDER:\n\n${lines}\n\nTotal: ${formatPrice(bagTotal)}\n\nPlease confirm product availability and delivery details.`;
    window.open(waLink(message), "_blank", "noopener,noreferrer");
  };

  return (
    <div className="site-shell">
      <div className="announcement">COMPLIMENTARY DELIVERY ON ORDERS OVER ₦100,000 <span>✦</span> MADE FOR THE WAY YOU MOVE</div>
      <header className="header">
        <button className="icon-btn mobile-toggle" aria-label="Open menu" onClick={() => setMobileMenu(!mobileMenu)}><Menu size={21} /></button>
        <a className="wordmark" href="#" aria-label="Khadelle home">KHADELLE<span>ATELIER</span></a>
        <nav className={`main-nav ${mobileMenu ? "is-open" : ""}`}>
          <a href="#home" onClick={() => setMobileMenu(false)}>Home</a>
          <button onClick={() => showCategory("All")}>Shop all</button>
          <button onClick={() => showCategory("Abayas")}>Abayas</button>
          <button onClick={() => showCategory("Clothing")}>Clothing</button>
          <button onClick={() => showCategory("Sneakers")}>Sneakers</button>
          <a href="#about" onClick={() => setMobileMenu(false)}>Our story</a>
          <a href="#contact" onClick={() => setMobileMenu(false)}>Contact</a>
        </nav>
        <div className="header-actions">
          <label className="search-wrap"><Search size={17} /><input value={query} onChange={(e) => { setQuery(e.target.value); setWishlistOnly(false); document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }); }} aria-label="Search products" placeholder="Search" /></label>
          <button className="icon-btn wishlist-head" aria-label="View wishlist" onClick={() => { setActiveCategory("All"); setQuery(""); setWishlistOnly(true); document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }); }}><Heart size={19} /></button>
          <button className="bag-trigger" onClick={() => setPanel("cart")} aria-label={`Shopping bag, ${bagCount} items`}><ShoppingBag size={19} /><span>Bag</span><i>{bagCount}</i></button>
        </div>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-photo" />
          <div className="hero-shade" />
          <div className="hero-content">
            <p className="eyebrow light">THE NEW SEASON — 2026</p>
            <h1>Define your style.<br /><em>Own your elegance.</em></h1>
            <p className="hero-copy">Discover timeless abayas, elegant women's fashion, and stylish sneakers, carefully selected for your lifestyle.</p>
            <div className="hero-ctas"><button className="button button-light" onClick={() => showCategory("All")}>Shop collection <ArrowRight size={16} /></button><a href="#story" className="text-link light-link">Explore now <ArrowDown size={14} /></a></div>
          </div>
          <div className="hero-caption"><span>01 / 03</span><span>THE ART OF EVERYDAY ELEGANCE</span></div>
          <span className="hero-side-note">A LITTLE MORE YOU, IN EVERY DETAIL</span>
        </section>

        <section className="intro-strip" id="story">
          <p>Thoughtful pieces.<br /><em>Beautifully lived in.</em></p>
          <span>From the first light of morning to the last plan of the evening, find the pieces that feel like you.</span>
          <a href="#about" className="arrow-circle"><ArrowDown size={17} /></a>
        </section>

        <section className="collections section-wrap">
          <div className="section-heading"><div><p className="eyebrow">FIND YOUR FEEL</p><h2>Considered <em>collections</em></h2></div><button className="text-link" onClick={() => showCategory("All")}>View everything <ArrowRight size={15} /></button></div>
          <div className="collection-grid">
            {([
              ["Abayas", "A softer kind of statement", "photo-1585487000160-6ebcfceb0d03"],
              ["Clothing", "The pieces you come back to", "photo-1539008835657-9e8e9680c956"],
              ["Sneakers", "Comfort with a point of view", "photo-1542291026-7eec264c27ff"],
            ] as const).map(([category, caption, photo], index) => (
              <button className={`collection-card collection-${index + 1}`} key={category} onClick={() => showCategory(category as Category)}>
                <img src={`https://images.unsplash.com/${photo}?auto=format&fit=crop&w=950&q=85`} alt={`${category} collection`} onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} />
                <span className="collection-num">0{index + 1} / 03</span><span className="collection-label"><span><small>{caption}</small><strong>{category}</strong></span><i><ArrowUpRight size={18} /></i></span>
              </button>
            ))}
          </div>
        </section>

        <section className="shop-section" id="shop">
          <div className="section-wrap">
            <div className="section-heading shop-heading"><div><p className="eyebrow">THE KHADELLE EDIT</p><h2>{activeCategory === "All" ? "Pieces to <em>love</em>" : `${activeCategory} to <em>love</em>`}</h2><p className="section-subtitle">A considered collection for wherever the day takes you.</p></div><label className="sort-select"><SlidersHorizontal size={15} /><select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products"><option value="featured">Featured</option><option value="new">New arrivals</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select><ChevronDown size={14} /></label></div>
              <div className="filter-row">
                <div className="category-pills">{(["All", "Abayas", "Clothing", "Sneakers"] as const).map((category) => <button key={category} className={activeCategory === category ? "active" : ""} onClick={() => { setActiveCategory(category); setWishlistOnly(false); setProductFilter("all"); }}>{category}</button>)}</div>
                <label className="price-select"><span>Price</span><select aria-label="Filter by price" value={priceFilter} onChange={(e) => setPriceFilter(e.target.value)}><option value="all">All prices</option><option value="under40">Under ₦40,000</option><option value="40to60">₦40,000–₦60,000</option><option value="over60">Over ₦60,000</option></select><ChevronDown size={13} /></label>
                <span className="result-count">{visibleProducts.length} pieces{wishlistOnly ? " · wishlist" : ""}</span>
            </div>
              <div className="edit-filters"><span>SHOP BY EDIT</span>{(["all", "Bestseller", "New", "Trending", "Sale"] as const).map((filter) => <button key={filter} className={productFilter === filter ? "active" : ""} onClick={() => setProductFilter(filter)}>{filter === "all" ? "All pieces" : filter === "Bestseller" ? "Best sellers" : filter === "New" ? "New arrivals" : filter === "Sale" ? "Special offers" : "Trending now"}</button>)}</div>
            {loadError && <p className="inline-error">{loadError}</p>}
            <div className="product-grid">
              {visibleProducts.map((product, index) => <ProductCard key={product.id} product={product} index={index} isWishlisted={wishlist.includes(product.id)} onWishlist={() => toggleWishlist(product.id)} onOpen={() => { setSelected(product); setPanel("product"); }} />)}
              {visibleProducts.length === 0 && <div className="empty-products">{wishlistOnly ? "Your wishlist is waiting for its first favourite." : "Nothing found just yet. Try another search."}</div>}
            </div>
            <div className="shop-more"><span>GOOD THINGS TAKE TIME. TAKE YOURS.</span><button className="text-link" onClick={() => { setActiveCategory("All"); setQuery(""); setWishlistOnly(false); setProductFilter("all"); }}>Browse the full edit <ArrowRight size={15} /></button></div>
          </div>
        </section>

        <section className="editorial">
          <div className="editorial-image" role="img" aria-label="An elegant neutral fashion look" />
          <div className="editorial-copy"><p className="eyebrow">MADE FOR YOUR MOMENTS</p><h2>Style is how<br />you <em>feel.</em></h2><p>We believe what you wear should feel like an extension of who you are: considered, confident, and completely your own.</p><button className="text-link" onClick={() => showCategory("Clothing")}>Find your feeling <ArrowRight size={15} /></button><span className="editorial-number">K / 25</span></div>
        </section>

        <section className="about section-wrap" id="about">
          <p className="eyebrow">A NOTE FROM KHADELLE</p><h2>Not more. Just <em>better.</em></h2>
          <p className="about-copy">KHADELLE is a love letter to getting dressed with intention. We bring together pieces that celebrate your everyday — modern modestwear, considered clothing, and sneakers made to keep up — selected with care and made to be worn your way.</p>
          <a href={`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent("Hello KHADELLE! I'd love to learn more about your collection.")}`} target="_blank" rel="noreferrer" className="text-link">A little more about us <ArrowUpRight size={15} /></a>
        </section>
        <section className="testimonial"><p className="eyebrow">KIND WORDS, WORN WELL</p><div className="testimonial-stars" aria-label="5 out of 5 stars">★★★★★</div><blockquote>“The pieces feel even more beautiful in person. Thoughtful quality, lovely fit, and the easiest ordering experience.”</blockquote><span>— AMINA O. · KHADELLE CUSTOMER</span></section>
        <section className="newsletter">
          <div><p className="eyebrow light">A GOOD THING IN YOUR INBOX</p><h2>A little note<br /><em>from us to you.</em></h2></div>
          <form onSubmit={async (e) => { e.preventDefault(); const input = e.currentTarget.elements.namedItem("email") as HTMLInputElement; try { if (supabase) { const { error } = await supabase.from("newsletter_subscribers").upsert({ email: input.value.trim().toLowerCase() }, { onConflict: "email", ignoreDuplicates: true }); if (error) throw error; } else { const subscribers = JSON.parse(localStorage.getItem("khadelle-newsletter") ?? "[]") as string[]; const normalized = input.value.trim().toLowerCase(); if (!subscribers.includes(normalized)) localStorage.setItem("khadelle-newsletter", JSON.stringify([...subscribers, normalized])); } setToast("You're on the list — thank you!"); input.value = ""; } catch (error) { setToast(error instanceof Error ? error.message : "We couldn't save your subscription. Please try again."); } }}><label htmlFor="newsletter-email">The occasional new arrival, styling note and something lovely.</label><div className="newsletter-input"><input id="newsletter-email" name="email" type="email" required placeholder="Your email address" /><button aria-label="Subscribe"><ArrowRight size={19} /></button></div></form>
        </section>
      </main>
      <footer className="footer" id="contact">
        <div className="footer-main"><a className="wordmark footer-mark" href="#">KHADELLE<span>ATELIER</span></a><p>Wear what feels like you.</p><div className="footer-links"><a className="footer-social" href="https://instagram.com" target="_blank" rel="noreferrer"><Instagram size={16} /> Follow along</a><a className="footer-social" href={`https://wa.me/${WA_NUMBER}`} target="_blank" rel="noreferrer"><WhatsAppMark /> Get in touch</a></div></div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} KHADELLE. MADE WITH INTENTION.</span><div><a href="#about">Our story</a><a href="#shop">Shop</a><button onClick={() => setPanel("admin")}>Studio sign in</button></div><span>LAGOS, NIGERIA</span></div>
      </footer>
      <a className="whatsapp-float" href={`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent("Hello KHADELLE! I'd like some help with your collection.")}`} target="_blank" rel="noreferrer" aria-label="Chat with KHADELLE on WhatsApp"><WhatsAppMark /></a>
      {toast && <div className="toast"><Check size={16} />{toast}</div>}
      {panel === "cart" && <CartDrawer bag={bag} total={bagTotal} onClose={() => setPanel(null)} onCheckout={orderBag} onRemove={(idx) => setBag((current) => current.filter((_, i) => i !== idx))} onQuantity={(idx, delta) => setBag((current) => current.map((item, i) => i === idx ? { ...item, quantity: Math.max(1, Math.min(Math.max(item.product.stock, 1), item.quantity + delta)) } : item))} onShop={() => { setPanel(null); showCategory("All"); }} />}
      {panel === "product" && selected && <ProductModal product={selected} onClose={() => setPanel(null)} onAdd={addToBag} onOrder={orderSingle} />}
      {panel === "admin" && <AdminPanel products={products} onClose={() => setPanel(null)} onChanged={async () => { try { setProducts(await fetchProducts()); } catch (error) { setToast(error instanceof Error ? error.message : "Could not refresh products."); } }} />}
    </div>
  );
}

function ProductCard({ product, index, isWishlisted, onWishlist, onOpen }: { product: Product; index: number; isWishlisted: boolean; onWishlist: () => void; onOpen: () => void }) {
  return <article className="product-card" style={{ animationDelay: `${Math.min(index, 6) * 70}ms` }}>
    <button className={`product-image image-${product.category.toLowerCase()}`} onClick={onOpen} aria-label={`View ${product.name}`}><img src={product.image} alt={product.name} loading="lazy" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} />{product.label && <span className={`product-tag ${product.label === "Sale" ? "sale-tag" : ""}`}>{product.label === "Bestseller" ? "BESTSELLER" : product.label.toUpperCase()}</span>}{product.stock === 0 && <span className="sold-out-tag">SOLD OUT</span>}</button>
    <button className={`heart-button ${isWishlisted ? "is-saved" : ""}`} onClick={onWishlist} aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}><Heart size={17} fill={isWishlisted ? "currentColor" : "none"} /></button>
    <div className="product-info" onClick={onOpen} role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && onOpen()}>    <div><span className="product-category">{product.subcategory}</span><h3>{product.name}</h3></div><span className="product-price">{formatPrice(product.price)}{product.oldPrice && <del>{formatPrice(product.oldPrice)}</del>}</span></div>
    {product.stock > 0 && <button className="quick-add" onClick={onOpen}>Discover piece <ArrowRight size={14} /></button>}
  </article>;
}

function ProductModal({ product, onClose, onAdd, onOrder }: { product: Product; onClose: () => void; onAdd: (p: Product, s: string, c: string, q?: number) => void; onOrder: (i: BagItem) => void }) {
  const [size, setSize] = useState(product.sizes[0] ?? "");
  const [color, setColor] = useState(product.colors[0] ?? "");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const inStock = product.stock > 0;
  return <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}><section className="product-modal" role="dialog" aria-modal="true" aria-label={product.name}>
    <button className="close-button" onClick={onClose} aria-label="Close"><X size={20} /></button><div className={`modal-photo image-${product.category.toLowerCase()}`}><img src={product.image} alt={product.name} onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} /></div>
    <div className="modal-details"><p className="eyebrow">{product.category} / {product.subcategory}</p><h2>{product.name}</h2><p className="modal-price">{formatPrice(product.price)} {product.oldPrice && <del>{formatPrice(product.oldPrice)}</del>}</p><p className="modal-description">{product.description}</p><p className={`stock-note ${inStock ? "" : "out"}`}>{inStock ? `${product.stock} available · Ready to wear` : "Currently out of stock"}</p>
      <div className="option-group"><div><span>Colour</span><b>{color}</b></div><div className="swatches">{product.colors.map((c) => <button key={c} className={`swatch ${color === c ? "selected" : ""}`} onClick={() => setColor(c)} aria-label={c} title={c}><i style={{ backgroundColor: colorValue(c) }} /></button>)}</div></div>
      <div className="option-group"><div><span>Size</span><b>{size}</b><button className="size-guide">Size guide</button></div><div className="size-options">{product.sizes.map((s) => <button key={s} onClick={() => setSize(s)} className={size === s ? "selected" : ""}>{s}</button>)}</div></div>
      <div className="quantity-row"><span>Quantity</span><div><button onClick={() => setQuantity((current) => Math.max(1, current - 1))} aria-label="Decrease quantity"><Minus size={14} /></button><span>{quantity}</span><button onClick={() => setQuantity((current) => Math.min(Math.max(product.stock, 1), current + 1))} aria-label="Increase quantity"><Plus size={14} /></button></div></div>
      <button className="button button-dark modal-add" disabled={!inStock || !size || !color} onClick={() => { onAdd(product, size, color, quantity); setAdded(true); }}>{added ? <><Check size={16} /> Added to your bag</> : <>Add to bag — {formatPrice(product.price * quantity)} <ArrowRight size={16} /></>}</button>
      <button className="wa-order-button" disabled={!inStock} onClick={() => onOrder({ product, size, color, quantity })}><WhatsAppMark /> Order now on WhatsApp</button>
      <p className="secure-note">Thoughtfully selected · Easy WhatsApp ordering</p>
    </div>
  </section></div>;
}

function CartDrawer({ bag, total, onClose, onCheckout, onRemove, onQuantity, onShop }: { bag: BagItem[]; total: number; onClose: () => void; onCheckout: () => void; onRemove: (i: number) => void; onQuantity: (i: number, d: number) => void; onShop: () => void }) {
  return <div className="overlay drawer-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}><aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Shopping bag">
    <header className="drawer-header"><div><span className="eyebrow">YOUR EDIT</span><h2>Your bag <small>({bag.reduce((n, item) => n + item.quantity, 0)})</small></h2></div><button className="close-button" onClick={onClose} aria-label="Close bag"><X size={20} /></button></header>
    {bag.length === 0 ? <div className="empty-bag"><div className="empty-icon"><ShoppingBag size={27} /></div><h3>A little room for something lovely.</h3><p>Your bag is taking a moment to itself.</p><button className="button button-dark" onClick={onShop}>Explore the collection <ArrowRight size={15} /></button></div> : <>
      <div className="cart-items">{bag.map((item, index) => <article className="cart-item" key={`${item.product.id}-${item.size}-${item.color}`}><img src={item.product.image} alt={item.product.name} /><div className="cart-item-info"><span>{item.product.subcategory}</span><h3>{item.product.name}</h3><p>{item.color} · Size {item.size}</p><div className="cart-item-foot"><div className="mini-quantity"><button aria-label="Decrease quantity" onClick={() => onQuantity(index, -1)}><Minus size={12} /></button><span>{item.quantity}</span><button aria-label="Increase quantity" onClick={() => onQuantity(index, 1)} disabled={item.quantity >= Math.max(item.product.stock, 1)}><Plus size={12} /></button></div><strong>{formatPrice(item.product.price * item.quantity)}</strong></div></div><button className="remove-item" onClick={() => onRemove(index)} aria-label={`Remove ${item.product.name}`}><Trash2 size={15} /></button></article>)}</div>
      <div className="cart-bottom"><p className="shipping-note"><span>✦</span> Complimentary delivery over ₦100,000</p><div className="total-row"><span>Estimated total</span><strong>{formatPrice(total)}</strong></div><p className="cart-disclaimer">Delivery details and availability will be confirmed with you on WhatsApp.</p><button className="button button-dark checkout-button" onClick={onCheckout}>Checkout on WhatsApp <ArrowRight size={16} /></button><button className="continue-shopping" onClick={onClose}><ArrowLeft size={14} /> Keep discovering</button></div>
    </>}
  </aside></div>;
}

function AdminPanel({ products, onClose, onChanged }: { products: Product[]; onClose: () => void; onChanged: () => void }) {
  const [session, setSession] = useState<{ email: string } | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [imageFile, setImageFile] = useState<File | undefined>();
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(async ({ data }) => {
      if (data.session?.user) {
        setSession({ email: data.session.user.email ?? "" });
        const { data: admin, error: roleError } = await supabase!.rpc("is_admin");
        if (roleError) setError(`Could not verify admin access: ${roleError.message}`);
        else setIsAdmin(Boolean(admin));
      }
    });
  }, []);
  const signIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true); setError("");
    const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (signInError) { setError(signInError.message); return; }
    setSession({ email: data.user.email ?? "" });
    const { data: admin, error: roleError } = await supabase.rpc("is_admin");
    if (roleError) setError(`Could not verify admin access: ${roleError.message}`);
    else setIsAdmin(Boolean(admin));
  };
  const signOut = async () => { await supabase?.auth.signOut(); setSession(null); setIsAdmin(false); };
  const startNew = () => {
    setEditing({ id: `new-${crypto.randomUUID()}`, name: "", category: "Abayas", subcategory: "", price: 0, description: "", colors: [], sizes: [], stock: 0, image: "", label: undefined });
    setImageFile(undefined);
  };
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setBusy(true); setError("");
    try {
      await saveProduct(editing, imageFile);
      setNotice("Product saved."); setEditing(null); setImageFile(undefined); onChanged();
    } catch (err) { setError(err instanceof Error ? err.message : "Could not save product."); }
    finally { setBusy(false); }
  };
  const remove = async (product: Product) => {
    if (!window.confirm(`Remove ${product.name}?`)) return;
    setError("");
    try { await deleteProduct(product); onChanged(); setNotice("Product removed."); }
    catch (err) { setError(err instanceof Error ? err.message : "Could not remove product."); }
  };
  const update = (key: keyof Product, value: string | number | string[] | undefined) => setEditing((current) => current ? { ...current, [key]: value } : current);

  return <div className="overlay admin-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}><section className="admin-panel" role="dialog" aria-modal="true" aria-label="KHADELLE studio">
    <header className="drawer-header admin-header"><div><span className="eyebrow">KHADELLE / STUDIO</span><h2>{session && isAdmin ? "Product studio" : "Studio access"}</h2></div><button className="close-button" onClick={onClose} aria-label="Close studio"><X size={20} /></button></header>
    {!supabase ? <div className="admin-not-configured"><div className="admin-lock">K</div><h3>Studio, coming together.</h3><p>Product management is securely available once Supabase is connected. Add the project URL and anon key to your environment to enable authenticated studio access.</p><code>VITE_SUPABASE_URL<br />VITE_SUPABASE_ANON_KEY</code><span>Storefront orders are ready on WhatsApp. This demo catalog is saved only in this browser.</span></div>
      : !session ? <form className="admin-login" onSubmit={signIn}><div className="admin-lock">K</div><p>For the people behind the pieces. Sign in with an authorized studio account.</p><label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" /></label><label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" /></label>{error && <p className="form-error">{error}</p>}<button className="button button-dark" disabled={busy}>{busy ? "Signing in..." : "Sign in to studio"} <ArrowRight size={15} /></button></form>
      : !isAdmin ? <div className="admin-login"><div className="admin-lock">K</div><p>This account doesn't have studio access. Please contact the KHADELLE administrator.</p>{error && <p className="form-error">{error}</p>}<button className="button button-dark" onClick={signOut}>Sign out</button></div>
      : editing ? <form className="product-form" onSubmit={save}><button type="button" className="text-link form-back" onClick={() => setEditing(null)}><ArrowLeft size={14} /> All products</button><h3>{editing.id.startsWith("new-") ? "Add a piece" : "Edit piece"}</h3>
        <div className="form-grid"><label>Product name<input value={editing.name} onChange={(e) => update("name", e.target.value)} required /></label><label>Category<select value={editing.category} onChange={(e) => update("category", e.target.value as Category)}><option>Abayas</option><option>Clothing</option><option>Sneakers</option></select></label><label>Category detail<input value={editing.subcategory} onChange={(e) => update("subcategory", e.target.value)} required /></label><label>Price (₦)<input type="number" min="0" value={editing.price} onChange={(e) => update("price", Number(e.target.value))} required /></label><label>Previous price (optional)<input type="number" min="0" value={editing.oldPrice ?? ""} onChange={(e) => update("oldPrice", e.target.value ? Number(e.target.value) : undefined)} /></label><label>Stock quantity<input type="number" min="0" value={editing.stock} onChange={(e) => update("stock", Number(e.target.value))} required /></label><label>Sizes, comma separated<input value={editing.sizes.join(", ")} onChange={(e) => update("sizes", e.target.value.split(",").map((x) => x.trim()).filter(Boolean))} /></label><label>Colours, comma separated<input value={editing.colors.join(", ")} onChange={(e) => update("colors", e.target.value.split(",").map((x) => x.trim()).filter(Boolean))} /></label><label>Label<select value={editing.label ?? ""} onChange={(e) => update("label", (e.target.value || undefined) as Product["label"])}><option value="">None</option><option value="New">New arrival</option><option value="Bestseller">Bestseller</option><option value="Sale">Sale</option></select></label><label className="image-upload">Product photo<input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0])} />{imageFile?.name ?? (editing.image ? "Current image will be kept" : "Choose an image")}</label><label className="full-field">Description<textarea value={editing.description} onChange={(e) => update("description", e.target.value)} rows={4} required /></label></div>
        {error && <p className="form-error">{error}</p>}<button className="button button-dark" disabled={busy}>{busy ? "Saving..." : "Save piece"} <Check size={15} /></button>
      </form>
      : <div className="admin-products"><div className="admin-toolbar"><p>Collection <span>{products.length} pieces</span></p><button className="button button-dark" onClick={startNew}><Plus size={15} /> Add a piece</button></div>{notice && <p className="admin-notice">{notice}</p>}{error && <p className="form-error">{error}</p>}{products.map((product) => <article className="admin-product" key={product.id}><img src={product.image} alt="" /><div><strong>{product.name}</strong><span>{product.category} · {formatPrice(product.price)} · {product.stock} in stock</span></div><button aria-label={`Edit ${product.name}`} onClick={() => setEditing(product)}>Edit</button><button aria-label={`Delete ${product.name}`} onClick={() => remove(product)}><Trash2 size={15} /></button></article>)}<button className="sign-out" onClick={signOut}>Sign out of studio</button></div>}
  </section></div>;
}

function colorValue(color: string) {
  const values: Record<string, string> = { Onyx: "#292722", Black: "#292722", Sand: "#cdbda0", Olive: "#7b775d", Espresso: "#5b4135", Ivory: "#e9e1d3", Burgundy: "#703943", Cream: "#e7dfd1", White: "#fffefa", Oat: "#c8b99f", Rose: "#bb7979" };
  return values[color] ?? "#ddd3c4";
}

function WhatsAppMark() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.48 0 .13 5.34.13 11.92c0 2.1.55 4.15 1.6 5.97L0 24l6.27-1.64a11.9 11.9 0 0 0 5.78 1.47h.01c6.57 0 11.92-5.35 11.93-11.92a11.85 11.85 0 0 0-3.47-8.43ZM12.06 21.8h-.01a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-3.72.98.99-3.63-.23-.37a9.87 9.87 0 0 1-1.52-5.27c0-5.46 4.45-9.91 9.9-9.91a9.85 9.85 0 0 1 7.01 2.91 9.85 9.85 0 0 1 2.9 7.02c0 5.46-4.45 9.91-9.92 9.91Zm5.44-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.48-1.75-1.65-2.05-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.11 3.22 5.11 4.52.72.31 1.28.5 1.72.64.72.23 1.37.2 1.89.12.58-.09 1.76-.72 2.01-1.42.25-.7.25-1.3.17-1.42-.08-.12-.27-.2-.57-.35Z"/></svg>;
}

export default App;
