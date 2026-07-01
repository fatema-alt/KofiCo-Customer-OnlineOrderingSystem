import { useEffect, useState, useRef } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

function Orders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [trackingOrder, setTrackingOrder] = useState(null);
  const pollingRef = useRef(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("success") === "1") {
      const orderNo = params.get("order_no");
      toast.success(
        orderNo
          ? `Payment successful! Order #${orderNo} is confirmed.`
          : "Payment successful! Your order is confirmed.",
        { duration: 6000 }
      );
      window.history.replaceState({}, "", "/orders");
    }

    const token = localStorage.getItem("token");
    const customerRaw = localStorage.getItem("customer");
    const customer = customerRaw ? JSON.parse(customerRaw) : null;

    if (!token || !customer?.id) {
      toast.error("Please sign in to view your orders");
      navigate("/signin");
      return;
    }

    fetchOrders(customer.id, token);

    // Set up 15s polling
    pollingRef.current = setInterval(() => {
      fetchOrders(customer.id, token, true);
    }, 15000);

    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
      }
    };
  }, [navigate]);

  // Keep track of trackingOrder status when orders list updates
  useEffect(() => {
    if (trackingOrder) {
      const updated = orders.find(o => o.id === trackingOrder.id);
      if (updated && updated.status !== trackingOrder.status) {
        setTrackingOrder(updated);
        toast.success(`Order #${updated.order_no} status updated to: ${statusLabel(updated.status)}`);
      }
    }
  }, [orders, trackingOrder]);

  const fetchOrders = async (customerId, token, isSilent = false) => {
    try {
      if (!isSilent) setLoading(true);
      const res = await api.get(`/customer/orders/${customerId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrders(res.data?.data || []);
    } catch (err) {
      console.error("Orders API Error:", err);
    } finally {
      if (!isSilent) setLoading(false);
    }
  };

  const statusMap = {
    pending: {
      text: "We received your order",
      color: "text-amber-400 bg-amber-500/10 border-amber-500/20",
      step: 0,
    },
    accepted: {
      text: "Your order has been accepted",
      color: "text-blue-400 bg-blue-500/10 border-blue-500/20",
      step: 1,
    },
    preparing: {
      text: "Your coffee is being prepared",
      color: "text-purple-400 bg-purple-500/10 border-purple-500/20",
      step: 2,
    },
    ready: {
      text: "Your order is ready!",
      color: "text-teal-400 bg-teal-500/10 border-teal-500/20",
      step: 3,
    },
    completed: {
      text: "Order completed ✓",
      color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
      step: 4,
    },
    cancelled: {
      text: "Order cancelled",
      color: "text-rose-400 bg-rose-500/10 border-rose-500/20",
      step: -1,
    },
  };

  const getStatusInfo = (status) => {
    return statusMap[status] || {
      text: status,
      color: "text-white/80 bg-white/10 border-white/10",
      step: 4,
    };
  };

  const statusLabel = (status) => {
    const labels = {
      pending: "Pending",
      accepted: "Accepted",
      preparing: "Preparing",
      ready: "Ready",
      completed: "Completed",
      cancelled: "Cancelled",
    };
    return labels[status] || status;
  };

  const steps = [
    { label: "Placed", icon: "🛒" },
    { label: "Accepted", icon: "👍" },
    { label: "Preparing", icon: "☕" },
    { label: "Ready", icon: "📦" },
    { label: "Completed", icon: "🎉" },
  ];

  if (loading) {
    return (
      <main className="min-h-screen bg-[#050302] text-white flex flex-col justify-between">
        <Navbar />
        <section className="flex-grow flex items-center justify-center pt-20">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto rounded-full border-4 border-[#d9a85c]/20 border-t-[#d9a85c] animate-spin"></div>
            <p className="mt-5 text-[#d9a85c] font-bold tracking-widest uppercase text-sm">
              Loading Orders
            </p>
          </div>
        </section>
        <Footer />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#050302] text-white flex flex-col justify-between overflow-x-hidden">
      <Navbar />

      <section className="relative flex-grow px-6 pt-36 pb-20 max-w-7xl mx-auto w-full">
        {/* Glow Effects */}
        <div className="absolute top-20 left-1/4 w-[350px] h-[350px] bg-[#d9a85c]/5 blur-[120px] rounded-full pointer-events-none"></div>
        <div className="absolute bottom-10 right-1/4 w-[400px] h-[400px] bg-[#8b5e2b]/5 blur-[130px] rounded-full pointer-events-none"></div>

        <div className="relative">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-12">
            <div>
              <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white mb-2">My Orders</h1>
              <p className="text-white/45 text-sm">Real-time status updates of your coffee kitchen orders.</p>
            </div>
            <button 
              onClick={() => {
                const customerRaw = localStorage.getItem("customer");
                const customer = customerRaw ? JSON.parse(customerRaw) : null;
                const token = localStorage.getItem("token");
                if (customer?.id) fetchOrders(customer.id, token);
              }}
              className="self-start md:self-center flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-5 py-2 hover:bg-white/[0.08] transition text-sm font-bold text-white/85"
            >
              🔄 Refresh List
            </button>
          </div>

          {orders.length === 0 ? (
            <div className="text-center text-white/40 py-24 border border-white/5 bg-white/[0.01] rounded-[2rem]">
              <span className="text-6xl block mb-6">☕</span>
              <h3 className="text-xl font-bold text-white mb-2">No orders placed yet</h3>
              <p className="text-sm text-white/50 max-w-md mx-auto mb-6">Enjoy our premium handcrafted coffee menu and track your order timeline in real-time here.</p>
              <button onClick={() => navigate("/menu")} className="gold-btn py-3 px-8 text-sm">Order Now</button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {orders.map((order) => {
                const statusInfo = getStatusInfo(order.status);
                const itemsSummary = order.items.map((i) => `${i.quantity}x ${i.item_name}`).join(", ");
                
                return (
                  <div
                    key={order.id}
                    className="group relative rounded-[2rem] border border-white/10 bg-white/[0.03] backdrop-blur-xl p-8 hover:border-[#d9a85c]/35 transition duration-300 flex flex-col justify-between min-h-[320px] shadow-xl hover:shadow-[0_15px_40px_rgba(219,168,92,0.08)]"
                  >
                    <div>
                      <div className="flex justify-between items-start gap-3 mb-6">
                        <div>
                          <p className="text-white/45 text-xs uppercase tracking-wider font-bold mb-1">
                            {new Date(order.created_at).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                          <h3 className="text-xl font-black text-white group-hover:text-[#d9a85c] transition">
                            #{order.order_no}
                          </h3>
                        </div>
                        <span className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider border ${statusInfo.color}`}>
                          {statusLabel(order.status)}
                        </span>
                      </div>

                      <p className="text-white/70 text-sm line-clamp-2 mb-4">
                        {itemsSummary}
                      </p>

                      <div className="space-y-2 mb-6 text-sm border-t border-white/5 pt-4">
                        <div className="flex justify-between">
                          <span className="text-white/40">Total Amount</span>
                          <span className="font-bold text-[#d9a85c]">৳ {parseFloat(order.grand_total).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-white/40">Payment</span>
                          <span className="font-semibold text-white/80">{order.payment_method_name}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => setTrackingOrder(order)}
                      className="w-full mt-auto rounded-full py-3.5 border border-[#d9a85c]/30 bg-[#d9a85c]/5 text-[#d9a85c] hover:bg-[#d9a85c] hover:text-black font-black text-sm transition duration-300 flex items-center justify-center gap-2"
                    >
                      📡 Track Live Status
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* TRACKING MODAL OVERLAY */}
      {trackingOrder && (() => {
        const statusInfo = getStatusInfo(trackingOrder.status);
        const curStep = statusInfo.step;
        const isCancelled = trackingOrder.status === "cancelled";

        return (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-[9999] flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
            <div className="relative bg-[#0d0a08] border border-white/10 w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden p-6 md:p-10 my-8 animate-fade-up">
              
              {/* Close Cross Button */}
              <button
                onClick={() => setTrackingOrder(null)}
                className="absolute top-6 right-6 w-10 h-10 rounded-full border border-white/10 hover:border-white/30 flex items-center justify-center bg-white/[0.02] text-xl text-white/70 hover:text-white transition cursor-pointer"
                title="Close Tracker"
              >
                ✕
              </button>

              {/* Back Link */}
              <button
                onClick={() => setTrackingOrder(null)}
                className="mb-6 flex items-center gap-2 text-white/50 hover:text-[#d9a85c] transition text-sm font-bold group cursor-pointer"
              >
                <span className="inline-block transform group-hover:-translate-x-1 transition-transform">←</span> Back to My Orders
              </button>

              {/* Modal Header */}
              <div className="mb-8 pr-12">
                <span className="text-[#d9a85c] text-xs font-black uppercase tracking-widest block mb-1">
                  Live Tracking ID: #{trackingOrder.id}
                </span>
                <h2 className="text-3xl font-black text-white">Order {trackingOrder.order_no}</h2>
                <p className="text-white/50 text-sm mt-1">
                  Placed on {new Date(trackingOrder.created_at).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>

              {/* Friendly Status Alert Box */}
              <div className={`p-5 rounded-2xl border ${statusInfo.color} mb-8 flex items-center gap-4`}>
                <span className="text-3xl">🔔</span>
                <div>
                  <h4 className="font-black text-base uppercase tracking-wide">
                    {statusLabel(trackingOrder.status)}
                  </h4>
                  <p className="text-sm opacity-90 mt-0.5">{statusInfo.text}</p>
                </div>
              </div>

              {/* Status Progress Timeline */}
              {!isCancelled ? (
                <div className="mb-10 px-2">
                  <div className="relative flex items-center justify-between w-full">
                    {/* Line Connector */}
                    <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[3px] bg-white/10 z-0"></div>
                    <div 
                      className="absolute left-0 top-1/2 -translate-y-1/2 h-[3px] bg-[#d9a85c] z-0 transition-all duration-500"
                      style={{ width: `${(curStep / (steps.length - 1)) * 100}%` }}
                    ></div>

                    {/* Step Nodes */}
                    {steps.map((step, idx) => {
                      const isCompleted = idx <= curStep;
                      const isActive = idx === curStep;
                      
                      return (
                        <div key={idx} className="relative z-10 flex flex-col items-center">
                          <div
                            className={`w-12 h-12 rounded-full flex items-center justify-center text-lg transition duration-500 shadow-lg ${
                              isActive
                                ? "bg-[#d9a85c] text-black ring-4 ring-[#d9a85c]/30 font-bold scale-110 animate-pulse"
                                : isCompleted
                                ? "bg-[#d9a85c] text-black"
                                : "bg-[#1f1a17] text-white/30 border border-white/5"
                            }`}
                          >
                            {step.icon}
                          </div>
                          <span className={`text-[11px] font-black uppercase tracking-wider mt-3 ${
                            isActive ? "text-[#d9a85c]" : isCompleted ? "text-white/80" : "text-white/20"
                          }`}>
                            {step.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="mb-10 p-6 rounded-2xl bg-rose-500/5 border border-rose-500/15 text-center">
                  <span className="text-4xl block mb-2">🛑</span>
                  <h4 className="font-bold text-rose-400">Order Cancellation Notice</h4>
                  <p className="text-sm text-white/60 mt-1">
                    {trackingOrder.note ? `Reason: "${trackingOrder.note}"` : "This order has been cancelled by the store support."}
                  </p>
                </div>
              )}

              {/* Order Items & Receipt Details */}
              <div className="border border-white/10 rounded-3xl bg-black/40 p-6 md:p-8 space-y-6">
                <h3 className="text-lg font-black text-white border-b border-white/5 pb-3">Items Summary</h3>
                
                <div className="divide-y divide-white/5 max-h-[160px] overflow-y-auto pr-2">
                  {trackingOrder.items.map((item, idx) => (
                    <div key={idx} className="py-3 flex justify-between items-center text-sm">
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-[#d9a85c] bg-[#d9a85c]/10 border border-[#d9a85c]/15 px-2.5 py-0.5 rounded-lg text-xs">
                          {item.quantity}x
                        </span>
                        <span className="text-white/80 font-semibold">{item.item_name}</span>
                      </div>
                      <span className="text-white/60 font-mono">৳ {(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                {/* Subtotal, delivery, discounts */}
                <div className="space-y-2 border-t border-white/5 pt-4 text-sm">
                  <div className="flex justify-between text-white/50">
                    <span>Subtotal</span>
                    <span className="font-mono">৳ {parseFloat(trackingOrder.subtotal).toFixed(2)}</span>
                  </div>
                  {parseFloat(trackingOrder.delivery_charge) > 0 && (
                    <div className="flex justify-between text-white/50">
                      <span>Delivery Charge</span>
                      <span className="font-mono">৳ {parseFloat(trackingOrder.delivery_charge).toFixed(2)}</span>
                    </div>
                  )}
                  {parseFloat(trackingOrder.discount) > 0 && (
                    <div className="flex justify-between text-rose-400">
                      <span>Discount Applied</span>
                      <span className="font-mono">- ৳ {parseFloat(trackingOrder.discount).toFixed(2)}</span>
                    </div>
                  )}
                  
                  <div className="flex justify-between items-center text-base font-black text-white border-t border-white/5 pt-4 mt-2">
                    <span>Grand Total</span>
                    <span className="text-[#d9a85c] font-mono text-lg">৳ {parseFloat(trackingOrder.grand_total).toFixed(2)}</span>
                  </div>
                </div>

                {/* Payment & Delivery Details */}
                <div className="grid sm:grid-cols-2 gap-6 pt-4 border-t border-white/5 text-sm">
                  <div>
                    <h4 className="text-xs uppercase tracking-wider font-bold text-white/40 mb-2">Payment Details</h4>
                    <div className="space-y-1 text-white/80">
                      <p><span className="text-white/40">Method:</span> {trackingOrder.payment_method_name}</p>
                      <p>
                        <span className="text-white/40">Status:</span>{" "}
                        <span className={`px-2 py-0.5 rounded text-[11px] font-bold uppercase ${
                          trackingOrder.payment_status === "paid" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                        }`}>
                          {trackingOrder.payment_status}
                        </span>
                      </p>
                    </div>
                  </div>
                  <div>
                    <h4 className="text-xs uppercase tracking-wider font-bold text-white/40 mb-2">Delivery Details</h4>
                    <div className="space-y-1 text-white/80">
                      <p><span className="text-white/40">Phone:</span> {trackingOrder.phone || "—"}</p>
                      <p className="line-clamp-2"><span className="text-white/40">Address:</span> {trackingOrder.address || "Coffee Shop pickup"}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Close Button */}
              <div className="mt-8 flex justify-center">
                <button
                  onClick={() => setTrackingOrder(null)}
                  className="rounded-full px-8 py-3 bg-white/5 hover:bg-white/10 hover:text-[#d9a85c] text-white/80 font-bold text-sm transition cursor-pointer"
                >
                  Close Tracker
                </button>
              </div>

            </div>
          </div>
        );
      })()}

      <Footer />
    </main>
  );
}

export default Orders;