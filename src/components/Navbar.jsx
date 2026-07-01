import { Link, useLocation, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import logo from "../assets/images/frontlogo.png";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faShoppingCart } from "@fortawesome/free-solid-svg-icons";
import { useState } from "react";
import toast from "react-hot-toast";

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();

  const { cart } = useCart();
  const { user, isLoggedIn, logout } = useAuth();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const handleCartClick = () => {
    if (!isLoggedIn) {
      toast("Please sign in to view your cart", { icon: "🔒" });
      navigate("/signin");
      return;
    }

    navigate("/cart");
  };

  const handleLogout = () => {
    logout();
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
    toast.success("Logged out successfully");
    navigate("/");
  };

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Menu", path: "/menu" },
    { name: "Our Story", path: "/our-story" },
  ];

  const userName =
    user?.name ||
    user?.full_name ||
    user?.username ||
    "User";

  return (
    <header className="fixed top-6 left-0 right-0 z-50 px-6">
      <nav className="max-w-7xl mx-auto rounded-full border border-[#d9a85c]/20 bg-black/45 backdrop-blur-xl shadow-[0_0_35px_rgba(217,168,92,0.12)]">
        <div className="px-7 py-4 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-[#d9a85c]/30 blur-xl group-hover:bg-[#d9a85c]/50 transition"></div>

              <img
                src={logo}
                alt="Kofi Co Logo"
                className="relative w-12 h-12 object-contain"
              />
            </div>

            <div>
              <h2 className="brand-font text-2xl font-black leading-none tracking-wide text-white">
                Kofi Co.
              </h2>

              <p className="mt-1 text-[9px] tracking-[0.45em] text-[#d9a85c] font-bold">
                COFFEE & BITES
              </p>
            </div>
          </Link>

          {/* Navigation */}
          <div className="hidden md:flex items-center gap-6 text-sm text-[#d6c7bb]">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`nav-link transition ${
                  location.pathname === link.path
                    ? "text-[#d9a85c] font-bold"
                    : ""
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Right side: Cart + Sign In / User Dropdown */}
          <div className="flex items-center gap-6">
            <button
              id="cart-icon"
              onClick={handleCartClick}
              className="relative text-[#d9a85c] hover:text-white transition"
            >
              <FontAwesomeIcon icon={faShoppingCart} className="w-6 h-6" />

              {cart.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-[#d9a85c] text-black text-xs font-bold px-2 py-0.5 rounded-full">
                  {cart.reduce((total, item) => total + item.qty, 0)}
                </span>
              )}
            </button>

            {isLoggedIn ? (
              <div className="relative hidden md:block">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="gold-btn small premium-btn-font"
                >
                  Hi, {userName}
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 mt-3 w-48 rounded-2xl border border-[#d9a85c]/20 bg-black/90 backdrop-blur-xl shadow-[0_0_30px_rgba(217,168,92,0.18)] overflow-hidden">
                    <Link
                      to="/profile"
                      onClick={() => setUserDropdownOpen(false)}
                      className="block px-5 py-3 text-sm font-semibold text-[#d6c7bb] hover:bg-[#d9a85c]/10 hover:text-[#d9a85c] transition"
                    >
                      My Profile
                    </Link>

                    <Link
                      to="/orders"
                      onClick={() => setUserDropdownOpen(false)}
                      className="block px-5 py-3 text-sm font-semibold text-[#d6c7bb] hover:bg-[#d9a85c]/10 hover:text-[#d9a85c] transition"
                    >
                      My Orders
                    </Link>

                    <button
                      onClick={handleLogout}
                      className="w-full text-left block px-5 py-3 text-sm font-semibold text-[#d6c7bb] hover:bg-[#d9a85c]/10 hover:text-[#d9a85c] transition"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/signin" className="gold-btn small premium-btn-font">
                Sign In
              </Link>
            )}

            {/* Mobile menu toggle */}
            <button
              className="md:hidden text-[#d9a85c] text-2xl"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden px-7 pb-5 flex flex-col gap-3 border-t border-[#d9a85c]/15 pt-4">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`nav-link transition ${
                  location.pathname === link.path
                    ? "text-[#d9a85c] font-bold"
                    : ""
                }`}
              >
                {link.name}
              </Link>
            ))}

            {isLoggedIn ? (
              <>
                <div className="pt-2 text-[#d9a85c] font-bold text-sm">
                  Hi, {userName}
                </div>

                <Link
                  to="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`nav-link transition ${
                    location.pathname === "/profile"
                      ? "text-[#d9a85c] font-bold"
                      : ""
                  }`}
                >
                  My Profile
                </Link>

                <Link
                  to="/orders"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`nav-link transition ${
                    location.pathname === "/orders"
                      ? "text-[#d9a85c] font-bold"
                      : ""
                  }`}
                >
                  My Orders
                </Link>

                <button
                  onClick={handleLogout}
                  className="text-left nav-link text-white/70 hover:text-[#d9a85c] transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/signin"
                onClick={() => setMobileMenuOpen(false)}
                className="nav-link text-[#d9a85c] font-bold"
              >
                Sign In
              </Link>
            )}
          </div>
        )}
      </nav>
    </header>
  );
}