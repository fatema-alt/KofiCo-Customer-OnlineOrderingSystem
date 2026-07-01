// src/pages/Cart.jsx
import React from "react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import toast from "react-hot-toast";
import { getMenuImageUrl } from "../utils/imageUrl";

export default function Cart() {
  const { cart, removeFromCart, updateQty, subtotal } = useCart();
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();

  const deliveryCharge = cart.length > 0 ? 30 : 0;
  const grandTotal = subtotal + deliveryCharge;

  const handleCheckout = () => {
    if (cart.length === 0) return;

    if (!isLoggedIn) {
      toast("Please sign in to checkout", { icon: "🔒" });
      navigate("/signin");
      return;
    }

    navigate("/checkout");
  };

  const handleRemove = (id, name) => {
    removeFromCart(id);
    toast.success(`${name} removed from cart`);
  };

  const handleDecreaseQty = (item) => {
    if (item.qty <= 1) {
      handleRemove(item.id, item.name);
      return;
    }

    updateQty(item.id, item.qty - 1);
  };

  const totalItems = cart.reduce((total, item) => total + item.qty, 0);

  return (
    <main className="min-h-screen bg-[#050302] text-white body-font overflow-hidden">
      <Navbar />

      <section className="relative px-6 pt-36 pb-24">
        {/* Premium Background Glow */}
        <div className="absolute top-28 left-10 w-80 h-80 rounded-full bg-[#d9a85c]/10 blur-[120px]" />
        <div className="absolute top-72 right-20 w-96 h-96 rounded-full bg-[#8b5e2b]/10 blur-[140px]" />
        <div className="absolute bottom-0 left-1/2 w-125 h-125 rounded-full bg-[#d9a85c]/5 blur-[160px]" />

        <div className="relative max-w-7xl mx-auto">
          {/* Heading */}
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10">
            <div>
              <p className="text-[#d9a85c] text-sm tracking-[0.35em] font-bold uppercase">
                Your Selection
              </p>

              <h2 className="section-heading-font mt-3 text-5xl md:text-6xl font-black leading-tight">
                Your Cart
              </h2>

              <p className="mt-3 text-white/55 max-w-xl">
                Review your favorite coffee & bites before moving to checkout.
              </p>
            </div>

            {cart.length > 0 && (
              <div className="inline-flex items-center gap-3 rounded-full border border-[#d9a85c]/20 bg-white/4.5 backdrop-blur-xl px-5 py-3 shadow-[0_0_30px_rgba(217,168,92,0.08)] w-fit">
                <span className="w-9 h-9 rounded-full bg-[#d9a85c]/15 text-[#d9a85c] flex items-center justify-center">
                  🛒
                </span>

                <div>
                  <p className="text-xs text-white/45 font-semibold">
                    Total Items
                  </p>
                  <p className="text-[#d9a85c] font-black">
                    {totalItems} item{totalItems > 1 ? "s" : ""}
                  </p>
                </div>
              </div>
            )}
          </div>

          {cart.length === 0 ? (
            <div className="max-w-3xl mx-auto rounded-4xl border border-[#d9a85c]/20 bg-white/4.5 p-12 md:p-16 text-center backdrop-blur-xl shadow-[0_0_45px_rgba(217,168,92,0.10)] animate-fade-up">
              <div className="relative w-28 h-28 mx-auto mb-8">
                <div className="absolute inset-0 rounded-full bg-[#d9a85c]/30 blur-2xl" />

                <div className="relative w-28 h-28 rounded-full bg-[#d9a85c]/10 border border-[#d9a85c]/25 flex items-center justify-center text-6xl">
                  🛒
                </div>
              </div>

              <p className="text-[#d9a85c] text-sm tracking-[0.3em] font-bold uppercase">
                Empty Cart
              </p>

              <h3 className="section-heading-font mt-3 text-4xl font-black">
                Your cart is empty
              </h3>

              <p className="mt-4 text-white/50 max-w-md mx-auto leading-relaxed">
                Browse our premium menu and add your favorite coffee, snacks and bites.
              </p>

              <Link
                to="/menu"
                className="inline-flex items-center justify-center gap-2 mt-8 bg-[#d9a85c] text-black font-black px-9 py-4 rounded-full hover:bg-[#f2c46f] transition hover:scale-105 shadow-[0_0_30px_rgba(217,168,92,0.22)]"
              >
                Browse Menu
                <span>→</span>
              </Link>
            </div>
          ) : (
            <div className="grid lg:grid-cols-[1.6fr_0.9fr] gap-8 items-start">
              {/* Cart Items */}
              <div className="space-y-5 animate-fade-up">
                <div className="rounded-[1.7rem] bg-white/4.5 border border-[#d9a85c]/20 shadow-[0_0_35px_rgba(217,168,92,0.08)] backdrop-blur-xl overflow-hidden">
                  <div className="px-6 py-5 border-b border-[#d9a85c]/15 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="w-10 h-10 rounded-full bg-[#d9a85c] text-black flex items-center justify-center font-black">
                        1
                      </span>

                      <div>
                        <h3 className="text-xl font-black text-[#d9a85c]">
                          Cart Items
                        </h3>
                        <p className="text-white/45 text-sm mt-1">
                          Adjust quantity or remove items.
                        </p>
                      </div>
                    </div>

                    <Link
                      to="/menu"
                      className="hidden sm:inline-flex items-center gap-2 text-sm font-bold text-white/60 hover:text-[#d9a85c] transition"
                    >
                      Add More
                      <span>+</span>
                    </Link>
                  </div>

                  <div className="divide-y divide-white/7">
                    {cart.map((item) => {
                      const imgUrl = getMenuImageUrl(item.image);
                      const itemTotal = Number(item.price) * item.qty;

                      return (
                        <div
                          key={item.id}
                          className="group p-5 md:p-6 hover:bg-white/2.5 transition"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
                            <div className="flex items-center gap-4 min-w-0">
                              <div className="relative shrink-0">
                                <div className="absolute inset-0 rounded-2xl bg-[#d9a85c]/20 blur-xl opacity-0 group-hover:opacity-100 transition" />

                                {imgUrl ? (
                                  <img
                                    src={imgUrl}
                                    alt={item.name}
                                    className="relative w-24 h-24 object-cover rounded-2xl border border-[#d9a85c]/15 shadow-lg"
                                  />
                                ) : (
                                  <div className="relative w-24 h-24 rounded-2xl bg-[#15100b] border border-[#d9a85c]/15 flex items-center justify-center text-4xl">
                                    ☕
                                  </div>
                                )}
                              </div>

                              <div className="min-w-0">
                                <h3 className="font-black text-xl text-white truncate">
                                  {item.name}
                                </h3>

                                <p className="text-white/45 text-sm mt-1">
                                  Freshly prepared for your order
                                </p>

                                <p className="text-[#d9a85c] font-bold text-sm mt-2">
                                  ৳ {Number(item.price).toFixed(2)} each
                                </p>
                              </div>
                            </div>

                            <div className="flex sm:flex-col md:flex-row items-center justify-between sm:justify-end gap-4">
                              {/* Quantity Controls */}
                              <div className="flex items-center gap-3 rounded-full bg-black/35 border border-[#d9a85c]/15 px-3 py-2">
                                <button
                                  onClick={() => handleDecreaseQty(item)}
                                  className="w-8 h-8 rounded-full bg-white/10 border border-white/10 text-white font-black hover:bg-[#d9a85c] hover:text-black hover:border-[#d9a85c] transition flex items-center justify-center"
                                >
                                  −
                                </button>

                                <span className="text-[#d9a85c] font-black min-w-6 text-center">
                                  {item.qty}
                                </span>

                                <button
                                  onClick={() => updateQty(item.id, item.qty + 1)}
                                  className="w-8 h-8 rounded-full bg-white/10 border border-white/10 text-white font-black hover:bg-[#d9a85c] hover:text-black hover:border-[#d9a85c] transition flex items-center justify-center"
                                >
                                  +
                                </button>
                              </div>

                              <div className="text-right min-w-27.5">
                                <p className="text-[#d9a85c] font-black text-xl">
                                  ৳ {itemTotal.toFixed(2)}
                                </p>

                                <button
                                  onClick={() => handleRemove(item.id, item.name)}
                                  className="mt-2 text-red-400 text-sm font-bold hover:text-red-300 transition"
                                >
                                  Remove
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Bottom Continue Shopping */}
                <div className="rounded-[1.7rem] bg-white/[0.035] border border-[#d9a85c]/15 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <p className="font-black text-white">
                      Want to add something else?
                    </p>
                    <p className="text-white/45 text-sm mt-1">
                      Explore more coffee, burgers, snacks and desserts.
                    </p>
                  </div>

                  <Link
                    to="/menu"
                    className="inline-flex justify-center items-center gap-2 rounded-full border border-[#d9a85c]/30 px-6 py-3 text-[#d9a85c] font-black hover:bg-[#d9a85c] hover:text-black transition"
                  >
                    Continue Ordering
                    <span>→</span>
                  </Link>
                </div>
              </div>

              {/* Cart Summary */}
              <aside className="lg:sticky lg:top-32 animate-fade-up">
                <div className="rounded-[1.7rem] bg-white/6 border border-[#d9a85c]/20 shadow-[0_0_45px_rgba(217,168,92,0.10)] backdrop-blur-xl p-6">
                  <div className="flex items-center gap-3 mb-6">
                    <span className="text-2xl">🧾</span>

                    <h3 className="text-2xl font-black text-[#d9a85c]">
                      Cart Summary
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

                        <span className="text-white/80 font-semibold min-w-20 text-right">
                          ৳ {(Number(item.price) * item.qty).toFixed(2)}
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
                      <span>Estimated Delivery Fee</span>
                      <span>৳ {deliveryCharge.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="h-px bg-[#d9a85c]/20 my-6" />

                  <div className="flex justify-between items-center">
                    <span className="text-xl font-black text-[#d9a85c]">
                      Estimated Total
                    </span>

                    <span className="text-3xl font-black text-[#d9a85c]">
                      ৳ {grandTotal.toFixed(2)}
                    </span>
                  </div>

                  <div className="mt-5 rounded-2xl border border-[#d9a85c]/20 bg-black/30 px-4 py-4 flex items-center justify-between">
                    <span className="text-white/70 font-semibold">
                      🕒 Delivery Time
                    </span>

                    <span className="text-white font-black">20–30 min</span>
                  </div>




                  <button
                    onClick={handleCheckout}
                    className="mt-7 w-full bg-[#d9a85c] text-black font-black py-4 rounded-full shadow-[0_0_30px_rgba(217,168,92,0.22)] hover:bg-[#f2c46f] transition hover:scale-[1.02] active:scale-95 text-lg"
                  >
                    {isLoggedIn
                      ? `Proceed to Checkout — ৳ ${grandTotal.toFixed(2)}`
                      : "Sign In to Checkout"}
                  </button>

                  <p className="mt-4 text-xs text-center text-white/45">
                    🔒 Secure checkout powered by Kofi Co.
                  </p>
                </div>
              </aside>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </main>
  );
}