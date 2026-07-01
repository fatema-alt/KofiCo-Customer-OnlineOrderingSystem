import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const navigate = useNavigate();
  const { updateUser } = useAuth();

  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/signin");
      return;
    }

    api
      .get("/customers/profile", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        const userData = res.data.data;

        setProfile(userData);

        setFormData({
          name: userData.name || "",
          email: userData.email || "",
          phone: userData.phone || "",
        });
      })
      .catch(() => {
        toast.error("Please sign in again");
        navigate("/signin");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [navigate]);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleCancel = () => {
    setFormData({
      name: profile.name || "",
      email: profile.email || "",
      phone: profile.phone || "",
    });

    setIsEditing(false);
  };

  const handleSave = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/signin");
      return;
    }

    if (!formData.name.trim()) {
      toast.error("Name is required");
      return;
    }

    if (!formData.phone.trim()) {
      toast.error("Phone number is required");
      return;
    }

    try {
      setSaving(true);

      const res = await api.put(
        "/customers/profile",
        formData,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const updatedProfile = res.data.data || formData;

      setProfile(updatedProfile);
      updateUser(updatedProfile);

      setFormData({
        name: updatedProfile.name || "",
        email: updatedProfile.email || "",
        phone: updatedProfile.phone || "",
      });

      setIsEditing(false);
      toast.success("Profile updated successfully");
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Profile update failed"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#050302] text-white body-font">
        <Navbar />

        <section className="min-h-screen flex items-center justify-center px-6">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto rounded-full border-4 border-[#d9a85c]/20 border-t-[#d9a85c] animate-spin"></div>
            <p className="mt-5 text-[#d9a85c] font-bold tracking-widest uppercase text-sm">
              Loading Profile
            </p>
          </div>
        </section>
      </main>
    );
  }

  if (!profile) {
    return null;
  }

  const firstLetter = profile?.name?.charAt(0)?.toUpperCase() || "U";

  return (
    <main className="min-h-screen bg-[#050302] text-white body-font overflow-hidden">
      <Navbar />

      <section className="relative px-6 pt-36 pb-24">
        {/* Premium Background Glow */}
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-[#d9a85c]/10 blur-[130px] rounded-full"></div>
        <div className="absolute bottom-0 right-0 w-87.5 h-87.5 bg-[#8b5e2b]/10 blur-[120px] rounded-full"></div>

        <div className="relative max-w-5xl mx-auto">
         

          <div className="grid lg:grid-cols-[0.9fr_1.4fr] gap-8 items-start">
            {/* Left Profile Summary Card */}
            <div className="rounded-[2rem] border border-[#d9a85c]/20 bg-white/[0.04] backdrop-blur-xl shadow-[0_0_45px_rgba(217,168,92,0.10)] p-8">
              <div className="flex flex-col items-center text-center">
                <div className="relative">
                  <div className="absolute inset-0 rounded-full bg-[#d9a85c]/30 blur-2xl"></div>

                  <div className="relative w-28 h-28 rounded-full bg-gradient-to-br from-[#f4c56d] to-[#8b5e2b] flex items-center justify-center text-black text-5xl font-black shadow-[0_0_35px_rgba(217,168,92,0.25)]">
                    {firstLetter}
                  </div>
                </div>

                <h2 className="mt-6 text-2xl font-black text-white">
                  {profile.name}
                </h2>

                <p className="mt-2 text-white/50 text-sm">
                  {profile.email || "No email provided"}
                </p>

                <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#d9a85c]/20 bg-[#d9a85c]/10 px-5 py-2">
                  <span className="w-2 h-2 rounded-full bg-[#d9a85c]"></span>
                  <span className="text-[#d9a85c] text-xs font-bold tracking-widest uppercase">
                    Kofi Member
                  </span>
                </div>
              </div>

              <div className="mt-8 pt-8 border-t border-white/10 space-y-4">
                <div className="flex justify-between gap-4">
                  <span className="text-white/45 text-sm">Account Status</span>
                  <span className="text-[#d9a85c] text-sm font-bold">Active</span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-white/45 text-sm">Phone</span>
                  <span className="text-white/80 text-sm font-semibold">
                    {profile.phone || "Not provided"}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Editable Information Card */}
            <div className="rounded-[2rem] border border-[#d9a85c]/20 bg-black/35 backdrop-blur-xl shadow-[0_0_45px_rgba(217,168,92,0.10)] overflow-hidden">
              <div className="flex items-center justify-between gap-4 px-8 py-6 border-b border-[#d9a85c]/15">
                <div>
                  <h2 className="text-2xl font-black text-white">
                    Personal Information
                  </h2>
                  <p className="mt-1 text-white/45 text-sm">
                    Update your name, email and phone number.
                  </p>
                </div>

                {!isEditing && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="gold-btn small premium-btn-font"
                  >
                    Edit
                  </button>
                )}
              </div>

              <form onSubmit={handleSave} className="p-8 space-y-6">
                {/* Name */}
                <div>
                  <label className="block mb-2 text-sm font-bold text-[#d9a85c]">
                    Full Name
                  </label>

                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className={`w-full rounded-2xl border px-5 py-4 outline-none transition ${
                      isEditing
                        ? "bg-white/10 border-[#d9a85c]/30 text-white focus:border-[#d9a85c] focus:shadow-[0_0_25px_rgba(217,168,92,0.15)]"
                        : "bg-white/[0.04] border-white/10 text-white/65 cursor-not-allowed"
                    }`}
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block mb-2 text-sm font-bold text-[#d9a85c]">
                    Email Address
                  </label>

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={!isEditing}
                    placeholder="Not provided"
                    className={`w-full rounded-2xl border px-5 py-4 outline-none transition ${
                      isEditing
                        ? "bg-white/10 border-[#d9a85c]/30 text-white focus:border-[#d9a85c] focus:shadow-[0_0_25px_rgba(217,168,92,0.15)]"
                        : "bg-white/[0.04] border-white/10 text-white/65 cursor-not-allowed"
                    }`}
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className="block mb-2 text-sm font-bold text-[#d9a85c]">
                    Phone Number
                  </label>

                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className={`w-full rounded-2xl border px-5 py-4 outline-none transition ${
                      isEditing
                        ? "bg-white/10 border-[#d9a85c]/30 text-white focus:border-[#d9a85c] focus:shadow-[0_0_25px_rgba(217,168,92,0.15)]"
                        : "bg-white/[0.04] border-white/10 text-white/65 cursor-not-allowed"
                    }`}
                  />
                </div>

                {isEditing && (
                  <div className="flex flex-col sm:flex-row gap-4 pt-4">
                    <button
                      type="submit"
                      disabled={saving}
                      className="gold-btn premium-btn-font disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {saving ? "Saving..." : "Save Changes"}
                    </button>

                    <button
                      type="button"
                      onClick={handleCancel}
                      disabled={saving}
                      className="rounded-full px-8 py-3 border border-white/15 text-white/70 font-bold hover:text-[#d9a85c] hover:border-[#d9a85c]/40 transition disabled:opacity-60"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}