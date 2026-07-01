// src/pages/Checkout.jsx
import React, { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import toast from "react-hot-toast";
import { getMenuImageUrl } from "../utils/imageUrl";
import { useCoupons } from "../components/CouponShowcase";

export default function Checkout() {
  const { cart, subtotal, clearCart } = useCart();
  const { user, isLoggedIn } = useAuth();

  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [orderNote, setOrderNote] = useState("");
  const [deliveryTime, setDeliveryTime] = useState("ASAP (20–30 min)");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [promoCode, setPromoCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [promoLoading, setPromoLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showCoupons, setShowCoupons] = useState(false);
  const [previousOrderCount, setPreviousOrderCount] = useState(0);
  const { coupons, couponLoading } = useCoupons();

  const deliveryCharge = 30;
  const discount = appliedCoupon?.discount ?? 0;
  const grandTotal = subtotal + deliveryCharge - discount;
  const visibleCoupons = coupons.filter(
    (coupon) => coupon.code !== "WELCOME" || previousOrderCount === 0
  );

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setPhone(user.phone || "");
      setAddress(user.address || "");
    }
  }, [user]);

  useEffect(() => {
    if (user?.id) {
      api
        .get(`/customer/orders/${user.id}`)
        .then((res) => {
          const orders = res.data?.data || [];
          setPreviousOrderCount(Array.isArray(orders) ? orders.length : 0);
        })
        .catch(() => setPreviousOrderCount(0));
    }
  }, [user?.id]);

  useEffect(() => {
    if (cart.length === 0) {
      toast("Your cart is empty", { icon: "🛒" });
      navigate("/menu");
    }
  }, [cart.length, navigate]);

  useEffect(() => {
    if (!isLoggedIn) {
      toast("Please sign in to checkout", { icon: "🔒" });
      navigate("/signin");
    }
  }, [isLoggedIn, navigate]);

  const handlePromoApply = async (selectedCode = null) => {
    const code = String(selectedCode || promoCode).trim().toUpperCase();
    if (!code) {
      toast("Enter a promo code first", { icon: "🎟️" });
      return;
    }

    if (subtotal <= 0) {
      toast.error("Add items to your cart before applying a promo code");
      return;
    }

    setPromoLoading(true);
    try {
      const res = await api.get(
        `/coupons/validate/${encodeURIComponent(code)}`,
        { params: { subtotal, customer_id: user?.id } }
      );

      if (res.data.status && res.data.data) {
        setAppliedCoupon(res.data.data);
        setPromoCode(res.data.data.code);
        setShowCoupons(false);
        toast.success(`${res.data.data.label} applied!`);
      } else {
        toast.error(res.data.message || "Invalid promo code");
      }
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Could not validate promo code"
      );
      setAppliedCoupon(null);
    } finally {
      setPromoLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setPromoCode("");
    setShowCoupons(false);
    toast("Promo code removed", { icon: "🎟️" });
  };

  const handlePlaceOrder = async () => {
    if (!name.trim() || !phone.trim()) {
      toast.error("Please fill in your name and phone number");
      return;
    }

    if (!address.trim()) {
      toast.error("Please enter your delivery address");
      return;
    }

    if (cart.length === 0) {
      toast.error("Cart is empty");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        customer_id: user?.id ?? null,
        customer_name: name,
        phone,
        address,
        items: cart.map((i) => ({
          menu_item_id: i.id,
          quantity: i.qty,
        })),
        delivery_charge: deliveryCharge,
        payment_method: paymentMethod,
        order_type: "delivery",
        order_note: orderNote,
        delivery_time: deliveryTime,
        coupon_code: appliedCoupon?.code ?? null,
      };

      const response = await api.post("/orders", payload);

      if (!response.data.status) {
        toast.error("Failed to place order: " + (response.data.message || ""));
        setLoading(false);
        return;
      }

      const orderData = response.data.data;

      if (paymentMethod === "sslz") {
        try {
          const payRes = await api.post("/payment/sslcommerz/initiate", {
            order_no: orderData.order_no,
          });

          if (payRes.data.status && payRes.data.data?.gateway_url) {
            clearCart();
            window.location.href = payRes.data.data.gateway_url;
            return;
          }

          toast.error(
            "Order created but payment could not start: " +
              (payRes.data.message || "Unknown error")
          );
        } catch (payErr) {
          const payMsg =
            payErr.response?.data?.message ||
            payErr.response?.data?.messages ||
            payErr.message;

          toast.error(
            `Order #${orderData.order_no} created, but payment failed: ${payMsg}`
          );
        }

        setLoading(false);
        return;
      }

      toast.success(
        `Order placed! Order #${orderData.order_no || orderData.order_id}`,
        { duration: 5000 }
      );

      clearCart();
      navigate("/orders");
    } catch (error) {
      console.error(error);

      toast.error(
        "Failed to place order. " +
          (error.response?.data?.message || error.message)
      );

      setLoading(false);
    }
  };

  const paymentMethods = [
    {
      key: "cash",
      label: "Cash on Delivery",
      icon: "💵",
      description: "Pay when your order arrives.",
      badge: "No online payment needed",
    },
    {
      key: "sslz",
      label: "Online Payment",
      icon: "🔒",
      description: "Pay securely using Card, bKash, Nagad, Rocket via SSLCommerz.",
      badge: "Secured by SSLCommerz",
    },
  ];

  const steps = [
    { label: "Cart", icon: "🛒", active: true },
    { label: "Delivery", icon: "📍", active: true },
    { label: "Payment", icon: "💳", active: true },
    { label: "Review", icon: "✓", active: false },
  ];

  return (
    <main className="min-h-screen bg-[#050302] text-white body-font overflow-hidden">
      <Navbar />

      <section className="relative px-6 pt-36 pb-24">
        <div className="absolute top-28 left-10 w-80 h-80 rounded-full bg-[#d9a85c]/10 blur-[120px]" />
        <div className="absolute top-72 right-20 w-96 h-96 rounded-full bg-[#8b5e2b]/10 blur-[140px]" />
        <div className="absolute bottom-0 left-1/2 w-[500px] h-[500px] rounded-full bg-[#d9a85c]/5 blur-[160px]" />

        <div className="relative max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-[1fr_1.1fr] gap-10 items-end mb-8">
            <div>
              
              <h2 className="section-heading-font mt-3 text-5xl md:text-6xl font-black leading-tight">
                Checkout
              </h2>

              <p className="mt-3 text-white/55 max-w-lg">
                Complete your order securely and enjoy freshly prepared coffee & bites at your doorstep.
              </p>
            </div>

            <div className="hidden md:flex items-center justify-center">
              <div className="flex items-center w-full max-w-lg">
                {steps.map((step, index) => (
                  <React.Fragment key={step.label}>
                    <div className="flex flex-col items-center gap-2">
                      <div
                        className={`w-12 h-12 rounded-full flex items-center justify-center border transition ${
                          step.active
                            ? "bg-[#d9a85c]/15 border-[#d9a85c] text-[#d9a85c] shadow-[0_0_25px_rgba(217,168,92,0.25)]"
                            : "bg-black/40 border-white/15 text-white/40"
                        }`}
                      >
                        <span className="text-lg">{step.icon}</span>
                      </div>

                      <span
                        className={`text-xs font-bold ${
                          step.active ? "text-white" : "text-white/45"
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>

                    {index < steps.length - 1 && (
                      <div
                        className={`flex-1 h-[2px] mx-3 mb-7 ${
                          index < 2 ? "bg-[#d9a85c]/70" : "bg-white/10"
                        }`}
                      />
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-[1.6fr_0.9fr] gap-8 items-start">
            <div className="space-y-6 animate-fade-up">
              {/* Delivery Information */}
              <div className="rounded-[1.7rem] bg-white/[0.045] border border-[#d9a85c]/20 shadow-[0_0_35px_rgba(217,168,92,0.08)] backdrop-blur-xl p-6">
                <div className="flex items-center gap-3 mb-5">
                  <span className="w-9 h-9 rounded-full bg-[#d9a85c] text-black flex items-center justify-center font-black">
                    1
                  </span>

                  <div>
                    <h3 className="text-xl font-black text-[#d9a85c]">
                      Delivery Information
                    </h3>
                    <p className="text-white/45 text-sm mt-1">
                      Tell us where to deliver your order.
                    </p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#d9a85c]">
                      👤
                    </span>

                    <input
                      type="text"
                      placeholder="Full Name *"
                      className="w-full pl-12 pr-4 py-4 rounded-xl bg-black/40 border border-[#d9a85c]/20 placeholder-white/45 text-white focus:outline-none focus:ring-2 focus:ring-[#d9a85c]/60 focus:border-[#d9a85c] transition"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>

                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#d9a85c]">
                      📞
                    </span>

                    <input
                      type="text"
                      placeholder="Phone Number *"
                      className="w-full pl-12 pr-4 py-4 rounded-xl bg-black/40 border border-[#d9a85c]/20 placeholder-white/45 text-white focus:outline-none focus:ring-2 focus:ring-[#d9a85c]/60 focus:border-[#d9a85c] transition"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>

                  <div className="relative md:col-span-2">
                    <span className="absolute left-4 top-5 text-[#d9a85c]">
                      📍
                    </span>

                    <textarea
                      placeholder="Delivery Address *"
                      rows={3}
                      maxLength={120}
                      className="w-full pl-12 pr-16 py-4 rounded-xl bg-black/40 border border-[#d9a85c]/20 placeholder-white/45 text-white focus:outline-none focus:ring-2 focus:ring-[#d9a85c]/60 focus:border-[#d9a85c] transition resize-none"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                    />

                    <span className="absolute right-4 bottom-4 text-xs text-white/35">
                      {address.length}/120
                    </span>
                  </div>

                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#d9a85c]">
                      📝
                    </span>

                    <input
                      type="text"
                      placeholder="Delivery Note (Optional)"
                      className="w-full pl-12 pr-4 py-4 rounded-xl bg-black/40 border border-[#d9a85c]/20 placeholder-white/45 text-white focus:outline-none focus:ring-2 focus:ring-[#d9a85c]/60 focus:border-[#d9a85c] transition"
                      value={orderNote}
                      onChange={(e) => setOrderNote(e.target.value)}
                    />
                  </div>

                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#d9a85c]">
                      🕒
                    </span>

                    <select
                      value={deliveryTime}
                      onChange={(e) => setDeliveryTime(e.target.value)}
                      className="w-full pl-12 pr-4 py-4 rounded-xl bg-black/40 border border-[#d9a85c]/20 text-white focus:outline-none focus:ring-2 focus:ring-[#d9a85c]/60 focus:border-[#d9a85c] transition appearance-none"
                    >
                      <option className="bg-[#050302]" value="ASAP (20–30 min)">
                        ASAP (20–30 min)
                      </option>
                      <option className="bg-[#050302]" value="Within 45 minutes">
                        Within 45 minutes
                      </option>
                      <option className="bg-[#050302]" value="Within 1 hour">
                        Within 1 hour
                      </option>
                    </select>

                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40">
                      ▾
                    </span>
                  </div>
                </div>
              </div>

              {/* Order Items */}
              <div className="rounded-[1.7rem] bg-white/[0.045] border border-[#d9a85c]/20 shadow-[0_0_35px_rgba(217,168,92,0.08)] backdrop-blur-xl p-6">
                <div className="flex items-center gap-3 mb-5">
                  <span className="w-9 h-9 rounded-full bg-[#d9a85c] text-black flex items-center justify-center font-black">
                    2
                  </span>

                  <div>
                    <h3 className="text-xl font-black text-[#d9a85c]">
                      Order Items
                    </h3>
                    <p className="text-white/45 text-sm mt-1">
                      Review your selected coffee & bites.
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-white/10 overflow-hidden bg-black/20">
                  {cart.map((item) => {
                    const imgUrl = getMenuImageUrl(item.image);

                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-4 px-4 py-4 border-b border-white/7 last:border-0 hover:bg-white/[0.025] transition"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          {imgUrl ? (
                            <img
                              src={imgUrl}
                              alt={item.name}
                              className="w-16 h-16 rounded-xl object-cover border border-[#d9a85c]/15 shadow-lg"
                            />
                          ) : (
                            <div className="w-16 h-16 rounded-xl bg-[#15100b] border border-[#d9a85c]/15 flex items-center justify-center text-2xl">
                              ☕
                            </div>
                          )}

                          <div className="min-w-0">
                            <p className="font-black text-sm md:text-base truncate">
                              {item.name}
                            </p>

                            <p className="text-white/45 text-xs md:text-sm mt-1">
                              Freshly prepared for your order
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-5 shrink-0">
                          <div className="hidden sm:flex items-center gap-3">
                            <span className="w-8 h-8 rounded-lg border border-[#d9a85c]/20 text-[#d9a85c] flex items-center justify-center">
                              ×
                            </span>

                            <span className="font-bold">{item.qty}</span>
                          </div>

                          <p className="text-[#d9a85c] font-black text-sm md:text-base min-w-[88px] text-right">
                            ৳ {(item.price * item.qty).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Payment Method */}
              <div className="rounded-[1.7rem] bg-white/[0.045] border border-[#d9a85c]/20 shadow-[0_0_35px_rgba(217,168,92,0.08)] backdrop-blur-xl p-6">
                <div className="flex items-center gap-3 mb-5">
                  <span className="w-9 h-9 rounded-full bg-[#d9a85c] text-black flex items-center justify-center font-black">
                    3
                  </span>

                  <div>
                    <h3 className="text-xl font-black text-[#d9a85c]">
                      Payment Method
                    </h3>

                    <p className="text-white/45 text-sm mt-1">
                      Choose cash payment or secure online payment.
                    </p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  {paymentMethods.map((method) => (
                    <button
                      key={method.key}
                      onClick={() => setPaymentMethod(method.key)}
                      type="button"
                      className={`relative text-left p-5 rounded-2xl transition border ${
                        paymentMethod === method.key
                          ? "bg-[#d9a85c] text-black border-[#d9a85c] shadow-[0_0_30px_rgba(217,168,92,0.25)]"
                          : "bg-black/35 text-white border-white/10 hover:border-[#d9a85c]/50"
                      }`}
                    >
                      {paymentMethod === method.key && (
                        <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-[#fff3cd] text-black flex items-center justify-center text-xs font-black">
                          ✓
                        </span>
                      )}

                      <div className="flex items-start gap-4">
                        <span
                          className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl ${
                            paymentMethod === method.key
                              ? "bg-black/10"
                              : "bg-[#d9a85c]/10"
                          }`}
                        >
                          {method.icon}
                        </span>

                        <div>
                          <h4
                            className={`font-black text-base ${
                              paymentMethod === method.key
                                ? "text-black"
                                : "text-white"
                            }`}
                          >
                            {method.label}
                          </h4>

                          <p
                            className={`mt-1 text-sm leading-relaxed ${
                              paymentMethod === method.key
                                ? "text-black/70"
                                : "text-white/50"
                            }`}
                          >
                            {method.description}
                          </p>

                          <span
                            className={`inline-block mt-3 text-xs font-black rounded-full px-3 py-1 ${
                              paymentMethod === method.key
                                ? "bg-black/15 text-black"
                                : "bg-[#d9a85c]/10 text-[#d9a85c]"
                            }`}
                          >
                            {method.badge}
                          </span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>

                {paymentMethod === "sslz" ? (
                  <div className="mt-5 rounded-2xl border border-[#d9a85c]/20 bg-black/30 p-4">
                    <p className="text-sm text-white/65 leading-relaxed">
                      🔒 You will be redirected to SSLCommerz secure payment page.
                      There you can pay using Card, bKash, Nagad, Rocket or other supported payment methods.
                    </p>
                  </div>
                ) : (
                  <div className="mt-5 rounded-2xl border border-[#d9a85c]/20 bg-black/30 p-4">
                    <p className="text-sm text-white/65 leading-relaxed">
                      💵 Please keep the exact amount ready. Payment will be collected when your order arrives.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Right Summary */}
            <aside className="lg:sticky lg:top-32 animate-fade-up">
              <div className="rounded-[1.7rem] bg-white/[0.06] border border-[#d9a85c]/20 shadow-[0_0_45px_rgba(217,168,92,0.10)] backdrop-blur-xl p-6">
                <div className="flex items-center gap-3 mb-6">
                  <span className="text-2xl">🛍️</span>

                  <h3 className="text-2xl font-black text-[#d9a85c]">
                    Order Summary
                  </h3>
                </div>

                <div className="space-y-3 mb-5">
                  {cart.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 text-sm"
                    >
                      <span className="text-white/75 truncate">
                        {item.name}
                      </span>

                      <span className="text-white/45">x{item.qty}</span>

                      <span className="text-white/80 font-semibold min-w-[80px] text-right">
                        ৳ {(item.price * item.qty).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="h-px bg-[#d9a85c]/20 my-5" />

                <div className="space-y-3">
                  <div className="flex justify-between text-white/70">
                    <span>Subtotal</span>
                    <span>৳ {subtotal.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between text-white/70">
                    <span>Delivery Fee</span>
                    <span>৳ {deliveryCharge.toFixed(2)}</span>
                  </div>

                  {discount > 0 && (
                    <div className="flex justify-between text-green-400">
                      <span>Discount</span>
                      <span>- ৳ {discount.toFixed(2)}</span>
                    </div>
                  )}
                </div>

                {appliedCoupon ? (
                  <div className="mt-5 rounded-xl border border-green-500/30 bg-green-500/10 px-4 py-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-green-400 font-black text-sm">
                        {appliedCoupon.code} applied
                      </p>
                      <p className="text-white/55 text-xs mt-1">
                        {appliedCoupon.description || appliedCoupon.label}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      className="text-red-400 text-sm font-bold hover:text-red-300 transition"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="mt-5 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowCoupons((prev) => !prev)}
                      className={`w-14 rounded-xl border border-dashed flex items-center justify-center transition ${
                        showCoupons
                          ? "border-pink-400/70 bg-pink-500/20 text-pink-300"
                          : "border-[#d9a85c]/40 bg-black/30 text-pink-400 hover:border-pink-400/70 hover:bg-pink-500/15"
                      }`}
                      title="Show available coupons"
                    >
                      🎟️
                    </button>

                    <input
                      type="text"
                      placeholder="Promo code"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                      className="min-w-0 flex-1 px-4 py-3 rounded-xl bg-black/35 border border-[#d9a85c]/20 placeholder-white/35 text-white focus:outline-none focus:ring-2 focus:ring-[#d9a85c]/60"
                    />

                    <button
                      type="button"
                      onClick={() => handlePromoApply()}
                      disabled={promoLoading}
                      className="px-5 py-3 rounded-xl bg-[#d9a85c] text-black font-black hover:bg-[#f2c46f] transition disabled:opacity-60"
                    >
                      {promoLoading ? "..." : "Apply"}
                    </button>
                  </div>
                )}

                {!appliedCoupon && showCoupons && (
                  <div className="mt-5 rounded-2xl border border-pink-400/20 bg-black/30 p-4 shadow-[0_0_25px_rgba(236,72,153,0.08)]">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-black text-pink-300">Available Coupons</p>
                        <p className="text-xs text-white/40">Tap a coupon to apply it instantly.</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowCoupons(false)}
                        className="text-pink-300 hover:text-white transition"
                      >
                        ✕
                      </button>
                    </div>

                    <div className="space-y-2">
                      {couponLoading && (
                        <p className="rounded-2xl border border-white/10 bg-white/[0.03] p-3 text-xs text-white/50">
                          Loading coupons...
                        </p>
                      )}

                      {!couponLoading && visibleCoupons.map((coupon) => (
                        <button
                          key={coupon.code}
                          type="button"
                          onClick={() => {
                            setPromoCode(coupon.code);
                            handlePromoApply(coupon.code);
                          }}
                          disabled={promoLoading || appliedCoupon?.code === coupon.code}
                          className={`w-full overflow-hidden rounded-2xl border p-3 text-left transition ${
                            appliedCoupon?.code === coupon.code
                              ? "border-green-400/40 bg-green-500/10"
                              : "border-white/10 bg-white/[0.035] hover:border-pink-400/40 hover:bg-pink-500/10"
                          } disabled:opacity-70`}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="rounded-full bg-[#d9a85c] px-2 py-0.5 text-[9px] font-black text-black">
                                  {coupon.badge}
                                </span>
                                <span className="font-black text-white">{coupon.code}</span>
                              </div>
                              <p className="mt-1 text-xs text-white/50">{coupon.description}</p>
                              <p className="mt-1 text-[11px] text-white/35">{coupon.details}</p>
                            </div>

                            <div className="shrink-0 text-right">
                              <p className="font-black text-[#f7c76b]">{coupon.discount}</p>
                              <p className="text-[10px] text-white/40">Apply →</p>
                            </div>
                          </div>
                        </button>
                      ))}

                      {!couponLoading && visibleCoupons.length === 0 && (
                        <p className="rounded-2xl border border-white/10 bg-white/[0.03] p-3 text-xs text-white/50">
                          No coupons available for this account right now.
                        </p>
                      )}
                    </div>
                  </div>
                )}

                <div className="h-px bg-[#d9a85c]/20 my-6" />

                <div className="flex justify-between items-center">
                  <span className="text-xl font-black text-[#d9a85c]">
                    Grand Total
                  </span>

                  <span className="text-3xl font-black text-[#d9a85c]">
                    ৳ {grandTotal.toFixed(2)}
                  </span>
                </div>

                <div className="mt-5 rounded-2xl border border-[#d9a85c]/20 bg-black/30 px-4 py-4 flex items-center justify-between">
                  <span className="text-white/70 font-semibold">
                    🕒 Estimated Delivery
                  </span>

                  <span className="text-white font-black">20–30 min</span>
                </div>

                <div className="mt-4 rounded-2xl border border-[#d9a85c]/20 bg-black/30 px-4 py-4">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-white/70 font-semibold">
                      Payment
                    </span>

                    <span className="text-[#d9a85c] font-black text-right">
                      {paymentMethod === "sslz"
                        ? "Online Payment"
                        : "Cash on Delivery"}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 mt-6 text-center">
                  <div className="rounded-2xl bg-black/25 border border-[#d9a85c]/15 p-3">
                    <div className="text-2xl mb-2">🛡️</div>
                    <p className="text-xs text-white/65 font-semibold">
                      Secure Payment
                    </p>
                  </div>

                  <div className="rounded-2xl bg-black/25 border border-[#d9a85c]/15 p-3">
                    <div className="text-2xl mb-2">☕</div>
                    <p className="text-xs text-white/65 font-semibold">
                      Freshly Prepared
                    </p>
                  </div>

                  <div className="rounded-2xl bg-black/25 border border-[#d9a85c]/15 p-3">
                    <div className="text-2xl mb-2">🛵</div>
                    <p className="text-xs text-white/65 font-semibold">
                      Fast Delivery
                    </p>
                  </div>
                </div>

                <button
                  onClick={handlePlaceOrder}
                  disabled={loading}
                  className="mt-7 w-full bg-[#d9a85c] text-black font-black py-4 rounded-full shadow-[0_0_30px_rgba(217,168,92,0.22)] hover:bg-[#f2c46f] transition hover:scale-[1.02] active:scale-95 text-lg disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loading
                    ? paymentMethod === "sslz"
                      ? "Redirecting to payment..."
                      : "Placing Order..."
                    : paymentMethod === "sslz"
                      ? `Pay Online — ৳ ${grandTotal.toFixed(2)}`
                      : `Confirm Order — ৳ ${grandTotal.toFixed(2)}`}
                </button>

                <p className="mt-4 text-xs text-center text-white/45">
                  🛡️ By placing this order, you agree to our{" "}
                  <span className="text-[#d9a85c] font-bold">
                    Terms & Conditions
                  </span>
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}