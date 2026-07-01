import { useSearchParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function PaymentFail() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const message = searchParams.get("msg") || "Payment could not be completed.";

  return (
    <main className="min-h-screen bg-[#050302] text-white body-font">
      <Navbar />
      <section className="px-6 pt-36 pb-24 max-w-xl mx-auto text-center animate-fade-up">
        <div className="rounded-2xl bg-white/5 border border-red-500/20 p-8">
          <div className="text-5xl mb-4">❌</div>
          <h2 className="section-heading-font text-3xl font-black mb-3 text-red-400">
            Payment Failed
          </h2>
          <p className="text-white/70 mb-8">{decodeURIComponent(message.replace(/\+/g, " "))}</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => navigate("/checkout")}
              className="px-6 py-3 rounded-full bg-[#d9a85c] text-black font-bold hover:bg-[#f2c46f] transition"
            >
              Try Again
            </button>
            <button
              onClick={() => navigate("/orders")}
              className="px-6 py-3 rounded-full bg-black/40 text-white/80 font-bold border border-white/10 hover:border-[#d9a85c]/40 transition"
            >
              View Orders
            </button>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
