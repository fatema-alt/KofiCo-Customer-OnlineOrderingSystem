import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../api/axios"; // your axios instance
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

export default function SignIn() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!emailOrPhone || !password) {
      setError("Please enter both email/phone and password");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await api.post("/customers/login", {
        phone: emailOrPhone,
        password,
      });

      const { customer, token } = res.data.data;

      // Use AuthContext to store auth state globally
      login(customer, token);

      toast.success(`Welcome back, ${customer.name}!`);
      navigate("/"); // go home
    } catch (err) {
      const msg = err.response?.data?.message || "Login failed";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#050302] text-white body-font">
      <Navbar />

      <section className="flex items-center justify-center px-6 py-24 mt-20">
        <div className="w-full max-w-md bg-white/5 rounded-3xl p-10 shadow-2xl border border-[#d9a85c]/15 animate-fade-up">
          <h2 className="text-4xl font-black text-[#d9a85c] mb-6 text-center">Sign In</h2>

          {error && (
            <p className="text-red-500 text-sm mb-4 text-center font-medium">{error}</p>
          )}

          <form onSubmit={handleLogin} className="flex flex-col gap-6">
            <div className="flex flex-col">
              <label className="text-white/70 font-bold mb-1" htmlFor="email">
                Email / Phone
              </label>
              <input
                type="text"
                id="email"
                value={emailOrPhone}
                onChange={(e) => setEmailOrPhone(e.target.value)}
                className="px-4 py-2 rounded-lg bg-black/40 border border-[#d9a85c]/20 placeholder-white/50 text-white focus:outline-none focus:ring-2 focus:ring-[#d9a85c]"
                placeholder="Enter your email or phone"
                required
              />
            </div>

            <div className="flex flex-col">
              <label className="text-white/70 font-bold mb-1" htmlFor="password">
                Password
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="px-4 py-2 rounded-lg bg-black/40 border border-[#d9a85c]/20 placeholder-white/50 text-white focus:outline-none focus:ring-2 focus:ring-[#d9a85c]"
                placeholder="Enter your password"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="bg-[#d9a85c] text-black font-bold py-3 rounded-full shadow-lg hover:bg-[#f2c46f] transition transform hover:scale-105 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>
          </form>

          <p className="mt-6 text-center text-white/60">
            New here?{" "}
            <span
              className="text-[#d9a85c] font-bold cursor-pointer hover:text-white transition"
              onClick={() => navigate("/signup")}
            >
              Create Account
            </span>
          </p>
        </div>
      </section>

      <Footer />
    </main>
  );
}