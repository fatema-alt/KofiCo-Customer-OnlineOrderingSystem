import { useEffect, useMemo, useRef, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../api/axios";
import { useCart } from "../context/CartContext";
import { getMenuImageUrl } from "../utils/imageUrl";
import AiMenuAssistant from "../components/AiMenuAssistant";

const createCartParticles = (x, y) => {
  for (let i = 0; i < 10; i++) {
    const particle = document.createElement("div");

    particle.style.position = "fixed";
    particle.style.left = `${x + 8}px`;
    particle.style.top = `${y + 8}px`;
    particle.style.width = "7px";
    particle.style.height = "7px";
    particle.style.borderRadius = "999px";
    particle.style.background = "#d9a85c";
    particle.style.boxShadow = "0 0 14px #d9a85c";
    particle.style.pointerEvents = "none";
    particle.style.zIndex = "99999";

    document.body.appendChild(particle);

    const angle = (Math.PI * 2 * i) / 10;
    const distance = 34 + Math.random() * 18;

    particle.animate(
      [
        { transform: "translate(0,0) scale(1)", opacity: 1 },
        {
          transform: `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance}px) scale(0)`,
          opacity: 0,
        },
      ],
      { duration: 520, easing: "ease-out" }
    );

    setTimeout(() => particle.remove(), 540);
  }
};

const flyToCartPremium = (imageElement) => {
  const cartIcon = document.getElementById("cart-icon");

  if (!imageElement || !cartIcon) return;

  const start = imageElement.getBoundingClientRect();
  const end = cartIcon.getBoundingClientRect();
  const clone = imageElement.cloneNode(true);

  clone.style.position = "fixed";
  clone.style.left = `${start.left}px`;
  clone.style.top = `${start.top}px`;
  clone.style.width = `${start.width}px`;
  clone.style.height = `${start.height}px`;
  clone.style.borderRadius = "18px";
  clone.style.overflow = "hidden";
  clone.style.zIndex = "99999";
  clone.style.pointerEvents = "none";
  clone.style.boxShadow = "0 18px 45px rgba(217,168,92,0.35)";
  clone.style.border = "1px solid rgba(217,168,92,0.35)";

  document.body.appendChild(clone);

  let startTime = null;
  const duration = 850;

  const animate = (timestamp) => {
    if (!startTime) startTime = timestamp;

    const progress = Math.min((timestamp - startTime) / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3);
    const curveHeight = -145;

    const x = start.left + (end.left - start.left) * ease;
    const y =
      start.top +
      (end.top - start.top) * ease +
      curveHeight * Math.sin(progress * Math.PI);

    const scale = 1 - progress * 0.82;

    clone.style.left = `${x}px`;
    clone.style.top = `${y}px`;
    clone.style.transform = `scale(${scale}) rotate(${progress * 18}deg)`;
    clone.style.opacity = `${1 - progress * 0.45}`;

    if (progress < 1) {
      requestAnimationFrame(animate);
      return;
    }

    clone.remove();

    cartIcon.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(1.45)" },
        { transform: "scale(0.92)" },
        { transform: "scale(1)" },
      ],
      { duration: 430, easing: "ease-out" }
    );

    createCartParticles(end.left, end.top);
  };

  requestAnimationFrame(animate);
};

function Menu() {
  const [categories, setCategories] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  
const { addToCart } = useCart(); // replace old addItem
  const itemImageRefs = useRef({});
  useEffect(() => {
    fetchMenuData();
  }, []);

  const fetchMenuData = async () => {
    try {
      setLoading(true);
      const menuResponse = await api.get("/menu-items");
      const menuData =
        menuResponse.data?.data ||
        menuResponse.data?.items ||
        menuResponse.data?.menu_items ||
        menuResponse.data ||
        [];

      const finalMenuItems = Array.isArray(menuData) ? menuData : [];

      const uniqueCategories = [
        ...new Set(finalMenuItems.map((item) => item.category_name).filter(Boolean)),
      ];

      const categoryList = uniqueCategories.map((name) => ({ id: name, name }));

      setMenuItems(finalMenuItems);
      setCategories(categoryList);
    } catch (error) {
      console.log("Menu API Error:", error);
      setCategories([]);
      setMenuItems([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      const itemName = item.name || item.item_name || "";
      const itemCategory = item.category_name || "";
      const matchSearch = itemName.toLowerCase().includes(search.toLowerCase());
      const matchCategory = selectedCategory === "all" || String(itemCategory) === String(selectedCategory);
      return matchSearch && matchCategory;
    });
  }, [menuItems, search, selectedCategory]);

  const formatPrice = (price) => Number(price || 0).toFixed(2);

  return (
    <main className="min-h-screen bg-[#050302] text-white body-font overflow-hidden">
      <Navbar />

      {/* Page Header */}
      <section className="relative px-6 pt-48 pb-14 bg-[#050302]">
        <div className="max-w-7xl mx-auto animate-fade-up">
          <p className="section-label-font text-[#d9a85c] tracking-widest text-sm font-extrabold uppercase">
            Our Menu
          </p>
          <h1 className="section-heading-font text-5xl sm:text-6xl lg:text-7xl font-black mt-4 tracking-tight leading-none">
            Choose Your Favorite <br />
            <span className="text-[#d9a85c]">Coffee & Bites</span>
          </h1>
          <p className="mt-6 max-w-2xl text-white/60 leading-relaxed font-medium">
            Browse fresh coffee, snacks, meals, and premium café specials from Kofi Co.
          </p>
        </div>
      </section>

      {/* Filter Section */}
      <section className="relative px-6 pb-10">
        <div className="max-w-7xl mx-auto rounded-3xl border border-[#d9a85c]/15 bg-white/5 p-5 backdrop-blur-xl shadow-2xl animate-fade-up">
          <div className="flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">
            {/* Search */}
            <div className="relative w-full lg:max-w-md">
              <span className="absolute left-5 top-1/2 -translate-y-1/2 text-[#d9a85c]">🔎</span>
              <input
                type="text"
                placeholder="Search coffee, food, snacks..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-full border border-white/10 bg-black/35 pl-12 pr-6 py-4 text-white outline-none placeholder:text-white/35 focus:border-[#d9a85c]/50 focus:shadow-[0_0_25px_rgba(217,168,92,0.15)] transition"
              />
            </div>

            {/* Categories */}
            <div className="relative w-full lg:w-auto lg:max-w-3xl overflow-hidden">
              <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1 pr-10">
                <button
                  onClick={() => setSelectedCategory("all")}
                  className={`whitespace-nowrap rounded-full px-6 py-3 text-sm font-extrabold transition hover:scale-105 ${
                    selectedCategory === "all"
                      ? "bg-[#d9a85c] text-black shadow-lg shadow-[#d9a85c]/20"
                      : "bg-black/35 text-white/70 border border-white/10 hover:border-[#d9a85c]/40 hover:text-[#d9a85c]"
                  }`}
                >
                  All
                </button>

                {categories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`whitespace-nowrap rounded-full px-6 py-3 text-sm font-extrabold transition hover:scale-105 ${
                      String(selectedCategory) === String(category.id)
                        ? "bg-[#d9a85c] text-black shadow-lg shadow-[#d9a85c]/20"
                        : "bg-black/35 text-white/70 border border-white/10 hover:border-[#d9a85c]/40 hover:text-[#d9a85c]"
                    }`}
                  >
                    {category.name || category.category_name}
                  </button>
                ))}
              </div>
              <div className="pointer-events-none absolute right-0 top-0 h-full w-12 bg-linear-to-l from-[#120c08] to-transparent"></div>
            </div>
          </div>

          <div className="mt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-t border-white/10 pt-4">
            <p className="text-white/45 text-sm">
              Showing <span className="text-[#d9a85c] font-bold">{filteredItems.length}</span> item{filteredItems.length !== 1 ? "s" : ""}
            </p>
            <p className="text-white/35 text-sm">Freshly prepared and ready to order</p>
          </div>
        </div>
      </section>
      {/* Menu Items */}
      <section className="relative px-6 pb-24">
        <div className="max-w-7xl mx-auto">
          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="rounded-3xl border border-white/10 bg-white/5 p-5 animate-pulse">
                  <div className="h-48 rounded-2xl bg-white/10 mb-5"></div>
                  <div className="h-3 w-20 rounded-full bg-white/10 mb-4"></div>
                  <div className="h-6 w-40 rounded-full bg-white/10 mb-4"></div>
                  <div className="h-4 w-full rounded-full bg-white/10 mb-3"></div>
                  <div className="h-4 w-2/3 rounded-full bg-white/10"></div>
                </div>
              ))}
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="rounded-3xl border border-[#d9a85c]/15 bg-white/5 p-12 text-center backdrop-blur-xl animate-fade-up">
              <div className="text-5xl mb-5">☕</div>
              <h3 className="section-heading-font text-3xl font-bold">No menu items found</h3>
              <p className="mt-3 text-white/50">Try another keyword or choose a different category.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredItems.map((item, index) => {
                const name = item.name || item.item_name || "Menu Item";
                const price = item.price || item.selling_price || 0;
                const description = item.description || item.short_description || "Freshly prepared premium café item from Kofi Co.";

                return (
                  <div
                    key={item.id}
                    className="group relative rounded-3xl border border-white/10 bg-white/5 p-5 overflow-hidden backdrop-blur-sm hover:border-[#d9a85c]/50 hover:bg-white/10 hover:shadow-2xl hover:shadow-[#d9a85c]/10 hover:scale-105 transition duration-300 animate-fade-up"
                    style={{ animationDelay: `${index * 70}ms` }}
                  >
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition duration-500 pointer-events-none">
                      <div className="absolute top-0 right-0 w-40 h-40 rounded-full bg-[#d9a85c]/15 blur-3xl"></div>
                    </div>

                    <div
                      ref={(el) => {
                        if (el) itemImageRefs.current[item.id] = el;
                      }}
                      className="relative h-48 rounded-2xl bg-[#15100b] border border-[#d9a85c]/15 mb-5 overflow-hidden group-hover:scale-105 transition duration-500"
                    >
                      {getMenuImageUrl(item.image_url || item.image) ? (
                        <img
                          src={getMenuImageUrl(item.image_url || item.image)}
                          alt={name}
                          className="w-full h-full object-cover"
                          loading="lazy"
                          decoding="async"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-5xl text-[#d9a85c]">☕</div>
                      )}
                      <div className="absolute inset-0 bg-linear-to-t from-black/45 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition"></div>
                      {item.status && (
                        <span className="absolute top-3 left-3 rounded-full bg-black/55 border border-[#d9a85c]/20 px-3 py-1 text-[11px] text-[#d9a85c] font-bold backdrop-blur-md uppercase">{item.status}</span>
                      )}
                    </div>

                    <p className="section-label-font text-[#d9a85c] text-xs font-bold tracking-widest uppercase">{item.category_name || "Kofi Co."}</p>

                    <h3 className="card-heading-font text-2xl font-bold mt-2 leading-tight group-hover:text-[#d9a85c] transition">{name}</h3>

                    <p className="card-text-font text-white/55 text-sm mt-3 leading-relaxed min-h-12">{description}</p>

                    {/* Add to Cart Button */}
                 {/* Add to Cart Button */}
<div className="mt-5 flex items-center justify-between">
  <p className="text-[#d9a85c] text-xl font-black">৳ {formatPrice(price)}</p>
  <button
    onClick={() => {
      flyToCartPremium(itemImageRefs.current[item.id]);

      window.setTimeout(() => {
        addToCart({
          id: item.id,
          name: name,
          price: price,
          image: item.image,
          category: item.category_name,
          qty: 1,
        });
      }, 220);
    }}
    className="rounded-full bg-[#d9a85c] px-5 py-3 text-black text-sm font-extrabold hover:bg-[#f2c46f] hover:scale-105 active:scale-95 transition shadow-lg shadow-[#d9a85c]/20"
  >
    Add +
  </button>
</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <Footer />

      <AiMenuAssistant />
    </main>
  );
}

export default Menu;