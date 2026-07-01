import { lazy, Suspense, useEffect, useState } from "react";
import Navbar from "../components/Navbar.jsx";
import heroImg from "../assets/images/hero.jpg";
import api from "../api/axios";
import { getMenuImageUrl } from "../utils/imageUrl";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { Autoplay, Navigation, Pagination } from "swiper/modules";
import AiMenuAssistant from "../components/AiMenuAssistant";
import { WelcomeCouponPopup } from "../components/CouponShowcase";

// Lazy Footer
const Footer = lazy(() => import("../components/Footer"));

// Typewriter Hero
function TypewriterHeroTitle() {
  const lines = [
    { text: "Crafted Coffee,", gold: false },
    { text: "Fresh Bites,", gold: false },
    { text: "Delivered Fast.", gold: true },
  ];

  const [visibleCount, setVisibleCount] = useState(0);
  const fullTextLength = lines.reduce((t, l) => t + l.text.length, 0);

  useEffect(() => {
    if (visibleCount >= fullTextLength) return;
    const timer = setTimeout(() => setVisibleCount((prev) => prev + 1), 42);
    return () => clearTimeout(timer);
  }, [visibleCount, fullTextLength]);

  let usedChars = 0;
  return (
    <h1 className="hero-heading-font text-5xl sm:text-6xl lg:text-7xl leading-none font-black tracking-tight">
      {lines.map((line, i) => {
        const start = usedChars;
        const end = start + line.text.length;
        const visibleInLine = Math.max(
          0,
          Math.min(visibleCount - start, line.text.length)
        );
        usedChars = end;

        const isFinished = visibleCount >= fullTextLength;
        return (
          <div key={i} className={line.gold ? "text-[#d9a85c]" : "text-white"}>
            {line.text.split("").map((char, cidx) => (
              <span
                key={cidx}
                className={`modern-type-letter ${
                  cidx < visibleInLine ? "modern-type-letter-show" : ""
                }`}
              >
                {char === " " ? "\u00A0" : char}
              </span>
            ))}
            {!isFinished && visibleCount >= start && visibleCount <= end && (
              <span className="modern-type-cursor"></span>
            )}
          </div>
        );
      })}
    </h1>
  );
}

function PopularItemImage({ filename, alt }) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const src = getMenuImageUrl(filename);

  if (!src || failed) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#15100b] text-5xl text-[#d9a85c]">
        ☕
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#15100b]">
      {!loaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#15100b]">
          <div className="w-10 h-10 rounded-full border-2 border-[#d9a85c]/20 border-t-[#d9a85c] animate-spin"></div>
        </div>
      )}

      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={`w-full h-full object-cover transition duration-700 group-hover:scale-110 ${
          loaded ? "opacity-100 scale-100" : "opacity-0 scale-105"
        }`}
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
      />
    </div>
  );
}

export default function Home() {
  const [popularItems, setPopularItems] = useState([]);
  const [popularLoading, setPopularLoading] = useState(true);

  const features = [
    { icon: "☕", title: "Fresh Coffee", text: "Freshly brewed coffee with rich aroma and premium café flavor." },
    { icon: "🍔", title: "Fresh Bites", text: "Delicious snacks and meals made with quality ingredients." },
    { icon: "🛵", title: "Fast Delivery", text: "Quick delivery support so customers get food on time." },
    { icon: "📦", title: "Easy Ordering", text: "Browse menu, place orders, and track everything easily online." },
  ];

  useEffect(() => {
   const fetchPopular = async () => {
  try {
    setPopularLoading(true);
    const res = await api.get("/menu-items");
    const menuData = res.data?.data || res.data?.items || res.data?.menu_items || res.data || [];
    setPopularItems(Array.isArray(menuData) ? menuData : []);
  } catch (err) {
    console.log("Home Popular Items Error:", err);
    setPopularItems([]);
  } finally {
    setPopularLoading(false);
  }
};
    fetchPopular();
  }, []);

  return (
    <main className="min-h-screen bg-[#050302] text-white overflow-hidden body-font">
      <Navbar />
      <WelcomeCouponPopup />

      {/* Hero Section */}
      <section className="relative min-h-screen pt-36 pb-12">
        <img src={heroImg} alt="Kofi Co Coffee" loading="eager" decoding="async" fetchPriority="high" className="absolute inset-0 w-full h-full object-cover object-center" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050302] via-[#050302]/55 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#050302]/75" />

        <div className="relative z-10 max-w-7xl mx-auto min-h-[650px] flex flex-col justify-center px-6 lg:px-10 xl:px-12">
          <div className="max-w-3xl ml-0 lg:ml-4 xl:ml-6 animate-fade-up">
            <div className="flex items-center gap-4 mb-8">
              <p className="hero-label-font tracking-widest text-[#d9a85c] text-sm font-extrabold uppercase">KOFI CO.</p>
              <span className="w-20 h-px bg-[#d9a85c]" />
            </div>

            <TypewriterHeroTitle />

            <p className="body-font mt-7 max-w-xl text-[#ead8c1] text-base sm:text-lg leading-relaxed font-medium">
              Experience premium café taste from home. Browse our menu, order online, and track your food in real time.
            </p>

            <div className="mt-9 flex flex-col sm:flex-row gap-4 animate-fade-up animation-delay-100">
              <a href="/menu" className="button-font inline-flex items-center justify-center rounded-full bg-[#d9a85c] px-9 py-4 text-black font-extrabold shadow-xl hover:bg-[#f2c46f] hover:scale-105 active:scale-95 transition">Order Now →</a>
              <a href="/orders" className="button-font inline-flex items-center justify-center rounded-full border border-[#d9a85c]/30 bg-black/25 px-9 py-4 text-white font-extrabold backdrop-blur-md hover:border-[#d9a85c] hover:text-[#d9a85c] hover:scale-105 active:scale-95 transition">Track Order</a>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="mt-14 ml-0 lg:ml-4 xl:ml-6 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 animate-fade-up animation-delay-200">
            <div className="w-full lg:w-auto rounded-3xl border border-[#d9a85c]/20 bg-black/25 backdrop-blur-xl shadow-2xl hover:border-[#d9a85c]/40 hover:bg-black/35 transition duration-300">
              <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#d9a85c]/20">
                <div className="px-8 py-6">
                  <h3 className="card-heading-font text-3xl font-black text-[#d9a85c]">50+</h3>
                  <p className="card-text-font text-white/75 text-sm mt-1">Beverages</p>
                </div>
                <div className="px-8 py-6">
                  <h3 className="card-heading-font text-3xl font-black text-[#d9a85c]">30+</h3>
                  <p className="card-text-font text-white/75 text-sm mt-1">Food Items</p>
                </div>
                <div className="px-8 py-6">
                  <h3 className="card-heading-font text-3xl font-black text-[#d9a85c]">10K+</h3>
                  <p className="card-text-font text-white/75 text-sm mt-1">Happy Customers</p>
                </div>
              </div>
            </div>
            <div className="hidden lg:flex items-center gap-5 rounded-3xl border border-[#d9a85c]/20 bg-black/25 backdrop-blur-xl px-8 py-6 shadow-2xl hover:border-[#d9a85c]/40 hover:bg-black/35 hover:scale-105 transition duration-300">
              <div>
                <p className="card-heading-font text-white text-xl font-bold">Fast Delivery</p>
                <p className="body-font text-[#d9a85c] font-semibold mt-1">30-45 mins</p>
              </div>
              <div className="w-14 h-14 rounded-full border border-[#d9a85c]/25 bg-[#d9a85c]/10 flex items-center justify-center text-2xl">🛵</div>
            </div>
          </div>
        </div>
      </section>
      {/* Popular Picks Swiper */}
<section className="relative bg-[#050302] px-6 py-20">
  <div className="max-w-7xl mx-auto">
    <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10 animate-fade-up">
      <div>
        <p className="section-label-font text-[#d9a85c] tracking-widest text-sm font-extrabold uppercase">
          Popular Picks
        </p>
        <h2 className="section-heading-font text-4xl sm:text-5xl font-black mt-3 tracking-tight">
          Fresh from Kofi Co.
        </h2>
      </div>
      <a
        href="/menu"
        className="button-font text-[#d9a85c] font-bold hover:text-white transition"
      >
        View Full Menu →
      </a>
    </div>

    <Swiper
      modules={[Autoplay, Navigation, Pagination]}
      spaceBetween={24}
      slidesPerView={1.2}
      loop={popularItems.length >= 6}
      autoplay={popularItems.length >= 2 ? { delay: 3000, disableOnInteraction: false } : false}
      navigation={popularItems.length >= 2}
      pagination={{ clickable: true }}
      breakpoints={{
        640: { slidesPerView: 1.5 },
        768: { slidesPerView: 2.2 },
        1024: { slidesPerView: 3 },
        1280: { slidesPerView: 3 },
      }}
    >
      {popularItems.map((item, index) => (
        <SwiperSlide key={item.id || index}>
          <div className="group relative rounded-3xl border border-white/10 bg-white/5 p-6 overflow-hidden backdrop-blur-sm hover:border-[#d9a85c]/50 hover:bg-white/10 hover:shadow-2xl hover:shadow-[#d9a85c]/10 hover:scale-105 transition duration-300 animate-fade-up">
            <div className="relative h-52 rounded-2xl bg-[#15100b] border border-[#d9a85c]/15 mb-6 overflow-hidden group-hover:scale-105 transition duration-500">
              <PopularItemImage filename={item.image} alt={item.name} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-70"></div>
              <div className="absolute top-4 left-4 rounded-full border border-[#d9a85c]/20 bg-black/45 px-3 py-1 text-xs font-bold text-[#d9a85c] backdrop-blur-md">
                Popular
              </div>
            </div>

            <p className="section-label-font text-[#d9a85c] text-xs font-bold tracking-widest uppercase">
              {item.category_name || "Kofi Co."}
            </p>

            <h3 className="card-heading-font text-2xl font-bold mt-2 group-hover:text-[#d9a85c] transition">
              {item.name}
            </h3>

            <p className="card-text-font text-white/55 text-sm mt-3 leading-relaxed min-h-12">
              {item.description}
            </p>

            <div className="mt-5 flex items-center justify-between">
              <p className="text-[#d9a85c] text-xl font-black">৳ {Number(item.price).toFixed(2)}</p>
              <a
                href="/menu"
                className="button-font rounded-full border border-[#d9a85c]/25 px-5 py-3 text-sm font-bold text-[#d9a85c] hover:bg-[#d9a85c] hover:text-black transition shadow-lg shadow-[#d9a85c]/20"
              >
                View →
              </a>
            </div>
          </div>
        </SwiperSlide>
      ))}
    </Swiper>
  </div>
</section>

      {/* Why Choose Us */}
      <section className="relative bg-[#050302] px-6 py-20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12 animate-fade-up">
            <p className="section-label-font text-[#d9a85c] tracking-widest text-sm font-extrabold uppercase">Why Choose Us</p>
            <h2 className="section-heading-font text-4xl sm:text-5xl font-black mt-3 tracking-tight">Made for Real Café Lovers</h2>
            <p className="body-font mt-5 text-white/60 leading-relaxed font-medium">Kofi Co. brings premium taste, simple ordering, and fast service together in one smooth online café experience.</p>
          </div>

          <div className="grid md:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div key={index} className="group rounded-3xl border border-[#d9a85c]/15 bg-white/5 p-7 text-center hover:border-[#d9a85c]/40 hover:bg-white/10 hover:scale-105 hover:shadow-2xl hover:shadow-[#d9a85c]/10 transition duration-300 animate-fade-up" style={{ animationDelay: `${index * 100}ms` }}>
                <div className="w-14 h-14 mx-auto rounded-full bg-[#d9a85c]/10 border border-[#d9a85c]/20 flex items-center justify-center text-2xl group-hover:bg-[#d9a85c] group-hover:text-black group-hover:scale-110 transition duration-300">{feature.icon}</div>
                <h3 className="card-heading-font mt-5 text-2xl font-bold group-hover:text-[#d9a85c] transition">{feature.title}</h3>
                <p className="card-text-font mt-3 text-white/55 text-sm leading-relaxed">{feature.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer lazy load */}
      <Suspense fallback={<div className="bg-[#050302] px-6 py-10 text-center text-white/40">Loading footer...</div>}>
        <Footer />
      </Suspense>

      <AiMenuAssistant />
    </main>
  );
}