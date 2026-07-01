import { useEffect, useState } from "react";
import api from "../api/axios";

function formatMoney(value) {
  const amount = Number(value || 0);
  return amount % 1 === 0 ? amount.toFixed(0) : amount.toFixed(2);
}

function isExpired(coupon) {
  if (!coupon?.end_date) return false;
  return new Date(coupon.end_date.replace(" ", "T")) < new Date();
}

function isNotStarted(coupon) {
  if (!coupon?.start_date) return false;
  return new Date(coupon.start_date.replace(" ", "T")) > new Date();
}

export function formatCouponForUi(coupon) {
  const code = String(coupon.code || "").toUpperCase();
  const isPercent = coupon.type === "percent";

  let tone = "gold";
  let badge = "OFFER";
  let icon = "🎟️";
  let title = "Special Offer";

  if (code === "WELCOME") {
    tone = "gold";
    badge = "NEW USER";
    icon = "🎁";
    title = "Welcome Gift";
  } else if (code === "FLAT50") {
    tone = "pink";
    badge = "POPULAR";
    icon = "🏷️";
    title = "Flat Discount";
  } else if (code === "KOFI10" || isPercent) {
    tone = "green";
    badge = "BEST VALUE";
    icon = "%";
    title = "Coffee Deal";
  }

  const discount = isPercent
    ? `${formatMoney(coupon.value)}% OFF`
    : `৳${formatMoney(coupon.value)} OFF`;

  const subtitle = isPercent
    ? `Orders over ৳${formatMoney(coupon.min_order)}`
    : code === "WELCOME"
      ? "On your first order"
      : `Orders over ৳${formatMoney(coupon.min_order)}`;

  const details = isPercent && Number(coupon.max_discount || 0) > 0
    ? `Max discount ৳${formatMoney(coupon.max_discount)}`
    : `Min order ৳${formatMoney(coupon.min_order)}`;

  return {
    ...coupon,
    code,
    badge,
    title,
    discount,
    subtitle,
    description: coupon.description || "Save more on your order",
    details,
    tone,
    icon,
  };
}

export function useCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [couponLoading, setCouponLoading] = useState(false);

  useEffect(() => {
    let alive = true;

    const fetchCoupons = async () => {
      setCouponLoading(true);
      try {
        const res = await api.get("/coupons");
        const list = res.data?.data || res.data?.coupons || [];

        const activeCoupons = Array.isArray(list)
          ? list
              .filter((coupon) => coupon.status === "active")
              .filter((coupon) => !isExpired(coupon))
              .filter((coupon) => !isNotStarted(coupon))
              .map(formatCouponForUi)
          : [];

        if (alive) setCoupons(activeCoupons);
      } catch (error) {
        console.log("Coupon list API error:", error);
        if (alive) setCoupons([]);
      } finally {
        if (alive) setCouponLoading(false);
      }
    };

    fetchCoupons();

    return () => {
      alive = false;
    };
  }, []);

  return { coupons, couponLoading };
}

const toneClasses = {
  gold: {
    border: "border-[#d9a85c]/45",
    glow: "bg-[#d9a85c]/20",
    badge: "bg-[#f7c76b] text-black",
    discount: "text-[#f7c76b]",
    button: "bg-[#d9a85c] text-black hover:bg-[#f2c46f]",
  },
  pink: {
    border: "border-pink-400/35",
    glow: "bg-pink-500/18",
    badge: "bg-pink-400 text-black",
    discount: "text-pink-300",
    button: "bg-pink-400/20 text-pink-200 hover:bg-pink-400 hover:text-black",
  },
  green: {
    border: "border-lime-400/35",
    glow: "bg-lime-500/16",
    badge: "bg-lime-400 text-black",
    discount: "text-lime-300",
    button: "bg-lime-400/20 text-lime-200 hover:bg-lime-400 hover:text-black",
  },
};

function copyCode(code, setCopiedCode) {
  navigator.clipboard?.writeText(code);
  setCopiedCode(code);
  window.setTimeout(() => setCopiedCode(""), 1200);
}

export function WelcomeCouponPopup() {
  const { coupons } = useCoupons();
  const [show, setShow] = useState(false);
  const [copiedCode, setCopiedCode] = useState("");

  const welcomeCoupon = coupons.find((coupon) => coupon.code === "WELCOME");

  useEffect(() => {
    if (!welcomeCoupon) return;

    const storedUser =
      localStorage.getItem("user") ||
      localStorage.getItem("customer") ||
      localStorage.getItem("authUser");

    if (!storedUser) return;

    let user = null;
    try {
      user = JSON.parse(storedUser);
    } catch {
      return;
    }

    const customerId = user?.id || user?.customer_id;
    if (!customerId) return;

    const seenKey = `kofi_welcome_coupon_seen_${customerId}`;
    if (localStorage.getItem(seenKey)) return;

    let timer = null;

    const checkOrders = async () => {
      try {
        const res = await api.get(`/customer/orders/${customerId}`);
        const orders = res.data?.data || [];

        if (Array.isArray(orders) && orders.length === 0) {
          timer = window.setTimeout(() => setShow(true), 900);
        }
      } catch {
        timer = window.setTimeout(() => setShow(true), 900);
      }
    };

    checkOrders();

    return () => {
      if (timer) window.clearTimeout(timer);
    };
  }, [welcomeCoupon]);

  const closePopup = () => {
    const storedUser =
      localStorage.getItem("user") ||
      localStorage.getItem("customer") ||
      localStorage.getItem("authUser");

    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        const customerId = user?.id || user?.customer_id;
        if (customerId) {
          localStorage.setItem(`kofi_welcome_coupon_seen_${customerId}`, "yes");
        }
      } catch {}
    }

    setShow(false);
  };

  if (!show || !welcomeCoupon) return null;

  return (
    <div className="fixed left-1/2 top-28 z-[80] w-[92%] max-w-xl -translate-x-1/2 rounded-3xl border border-[#d9a85c]/40 bg-[#100a06]/95 p-5 shadow-[0_0_45px_rgba(217,168,92,0.25)] backdrop-blur-xl">
      <button
        type="button"
        onClick={closePopup}
        className="absolute right-4 top-4 h-8 w-8 rounded-full bg-white/10 text-white/70 hover:bg-[#d9a85c] hover:text-black"
      >
        ✕
      </button>

      <div className="flex items-center gap-4 pr-8">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#d9a85c]/15 text-4xl">
          🎁
        </div>

        <div>
          <p className="text-xs font-black uppercase tracking-[0.25em] text-[#d9a85c]">
            New User Gift
          </p>
          <h3 className="mt-1 text-2xl font-black text-white">
            Use WELCOME & get {welcomeCoupon.discount}
          </h3>
          <p className="mt-1 text-sm text-white/55">
            First order only • {welcomeCoupon.details}
          </p>

          <button
            type="button"
            onClick={() => copyCode("WELCOME", setCopiedCode)}
            className="mt-3 rounded-full bg-[#d9a85c] px-5 py-2 text-sm font-black text-black hover:bg-[#f2c46f]"
          >
            {copiedCode === "WELCOME" ? "Copied!" : "Copy WELCOME"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CouponShowcase({ compact = false, showHeader = true }) {
  const { coupons, couponLoading } = useCoupons();
  const [copiedCode, setCopiedCode] = useState("");

  return (
    <div className="relative overflow-hidden rounded-[2rem] border border-[#d9a85c]/20 bg-white/[0.045] p-5 backdrop-blur-xl shadow-[0_0_35px_rgba(217,168,92,0.08)]">
      <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-[#d9a85c]/10 blur-3xl" />

      {showHeader && (
        <div className="relative mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.3em] text-[#d9a85c]">Special Offers</p>
            <h2 className="mt-2 text-3xl font-black text-white">Coupons for You</h2>
            <p className="mt-1 text-sm text-white/55">Use these coupons and save more on your favorite items.</p>
          </div>
          <a href="/checkout" className="text-sm font-black text-[#d9a85c] transition hover:text-white">
            Apply at checkout →
          </a>
        </div>
      )}

      {couponLoading ? (
        <div className="relative rounded-2xl border border-white/10 bg-black/25 p-5 text-sm text-white/55">
          Loading coupons...
        </div>
      ) : coupons.length === 0 ? (
        <div className="relative rounded-2xl border border-white/10 bg-black/25 p-5 text-sm text-white/55">
          No active coupons available right now.
        </div>
      ) : (
        <div className={`relative grid gap-4 ${compact ? "md:grid-cols-3" : "lg:grid-cols-3"}`}>
          {coupons.map((coupon) => {
            const tone = toneClasses[coupon.tone] || toneClasses.gold;

            return (
              <div
                key={coupon.code}
                className={`group relative overflow-hidden rounded-3xl border ${tone.border} bg-[#0b0805] p-5 transition hover:-translate-y-1 hover:bg-white/[0.06]`}
              >
                <div className={`absolute -right-10 -top-10 h-28 w-28 rounded-full ${tone.glow} blur-2xl transition group-hover:scale-125`} />
                <div className="relative flex items-start justify-between gap-3">
                  <span className={`rounded-full px-3 py-1 text-[10px] font-black ${tone.badge}`}>{coupon.badge}</span>
                  <div className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${tone.border} bg-black/30 text-2xl ${tone.discount}`}>
                    {coupon.icon}
                  </div>
                </div>

                <div className="relative mt-6">
                  <p className="text-sm font-bold text-white/65">{coupon.title}</p>
                  <h3 className="mt-2 text-xl font-black tracking-wide text-white">{coupon.code}</h3>
                  <p className={`mt-2 text-4xl font-black ${tone.discount}`}>{coupon.discount}</p>
                  <p className="mt-1 text-xs font-bold uppercase text-white/70">{coupon.subtitle}</p>
                </div>

                <div className="relative mt-5 space-y-2 text-xs text-white/55">
                  <p>☑ {coupon.description}</p>
                  <p>🧾 {coupon.details}</p>
                </div>

                <div className="relative mt-5 border-t border-dashed border-white/10 pt-4">
                  <button
                    type="button"
                    onClick={() => copyCode(coupon.code, setCopiedCode)}
                    className={`w-full rounded-2xl px-4 py-3 text-sm font-black transition ${tone.button}`}
                  >
                    {copiedCode === coupon.code ? "Copied!" : "📋 Copy Code"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
