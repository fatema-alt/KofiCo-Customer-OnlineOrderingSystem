import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../api/axios"; // Axios instance
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

export default function SignUp() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await api.post("/customers/register", formData);

      // Build the customer object from the response
      const resData = res.data.data;
      const customer = {
        id: resData.customer_id,
        name: resData.name || formData.name,
        phone: resData.phone || formData.phone,
        email: resData.email || formData.email || null,
      };
      const token = resData.token;

      // Store via AuthContext for reactive updates
      login(customer, token);

      toast.success("Account created successfully!");
      navigate("/"); // Redirect to home
    } catch (err) {
      console.log(err.response?.data);
      const msg = err.response?.data?.data
        ? Object.values(err.response.data.data).join(" | ")
        : err.response?.data?.message || "Something went wrong";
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
          <h2 className="text-4xl font-black text-[#d9a85c] mb-6 text-center">
            Create Account
          </h2>
          {error && (
            <p className="text-red-500 text-sm mb-4 text-center font-medium">
              {error}
            </p>
          )}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <input
              type="text"
              name="name"
              placeholder="Full Name"
              className="px-4 py-2 rounded-lg bg-black/40 border border-[#d9a85c]/20 placeholder-white/50 text-white focus:outline-none focus:ring-2 focus:ring-[#d9a85c]"
              value={formData.name}
              onChange={handleChange}
              required
            />
            <input
              type="email"
              name="email"
              placeholder="Email (optional)"
              className="px-4 py-2 rounded-lg bg-black/40 border border-[#d9a85c]/20 placeholder-white/50 text-white focus:outline-none focus:ring-2 focus:ring-[#d9a85c]"
              value={formData.email}
              onChange={handleChange}
            />
            <input
              type="text"
              name="phone"
              placeholder="Phone Number"
              className="px-4 py-2 rounded-lg bg-black/40 border border-[#d9a85c]/20 placeholder-white/50 text-white focus:outline-none focus:ring-2 focus:ring-[#d9a85c]"
              value={formData.phone}
              onChange={handleChange}
              required
            />
            <input
              type="password"
              name="password"
              placeholder="Password"
              className="px-4 py-2 rounded-lg bg-black/40 border border-[#d9a85c]/20 placeholder-white/50 text-white focus:outline-none focus:ring-2 focus:ring-[#d9a85c]"
              value={formData.password}
              onChange={handleChange}
              required
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-[#d9a85c] text-black font-bold py-3 rounded-full shadow-lg hover:bg-[#f2c46f] transition transform hover:scale-105 mt-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <p className="mt-6 text-center text-white/60">
            Already have an account?{" "}
            <span
              className="text-[#d9a85c] font-bold cursor-pointer hover:text-white transition"
              onClick={() => navigate("/signin")}
            >
              Sign In
            </span>
          </p>
        </div>
      </section>
      <Footer />
    </main>
  );
}