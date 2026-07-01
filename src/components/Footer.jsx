import { Link } from "react-router-dom";
import logo from "../assets/images/frontlogo.png";

function Footer() {
  return (
    <footer className="bg-[#050302] border-t border-[#d9a85c]/15 px-6 py-14">
      <div className="max-w-7xl mx-auto">
        <div className="grid gap-10 md:grid-cols-4">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-3">
              <img
                src={logo}
                alt="Kofi Co Logo"
                className="w-14 h-14 object-contain"
              />

              <div>
                <h2 className="brand-font text-2xl font-black text-white">
                  Kofi Co.
                </h2>
                <p className="text-[10px] tracking-[0.35em] text-[#d9a85c] font-bold">
                  COFFEE & BITES
                </p>
              </div>
            </Link>

            <p className="mt-5 text-white/60 text-sm leading-relaxed">
              Premium coffee, fresh bites, and fast online ordering experience
              for café lovers.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-[#d9a85c] font-bold tracking-widest text-sm mb-5">
              QUICK LINKS
            </h3>

            <div className="flex flex-col gap-3 text-white/65 text-sm">
              <Link to="/" className="hover:text-[#d9a85c] transition">
                Home
              </Link>
              <Link to="/menu" className="hover:text-[#d9a85c] transition">
                Menu
              </Link>
              <Link to="/orders" className="hover:text-[#d9a85c] transition">
                Orders
              </Link>
              <Link to="/profile" className="hover:text-[#d9a85c] transition">
                Profile
              </Link>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-[#d9a85c] font-bold tracking-widest text-sm mb-5">
              CONTACT
            </h3>

            <div className="flex flex-col gap-3 text-white/65 text-sm">
              <p>📍 Dhaka, Bangladesh</p>
              <p>📞 +880 1234 567890</p>
              <p>✉️ support@kofico.com</p>
            </div>
          </div>

          {/* Opening Hours */}
          <div>
            <h3 className="text-[#d9a85c] font-bold tracking-widest text-sm mb-5">
              OPENING HOURS
            </h3>

            <div className="flex flex-col gap-3 text-white/65 text-sm">
              <p>Saturday - Thursday</p>
              <p className="text-white">09:00 AM - 11:00 PM</p>
              <p>Friday</p>
              <p className="text-white">03:00 PM - 11:00 PM</p>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-white/45 text-sm">
            © 2026 Kofi Co. All rights reserved.
          </p>

          <div className="flex items-center gap-4 text-white/55 text-sm">
            <span className="hover:text-[#d9a85c] transition cursor-pointer">
              Facebook
            </span>
            <span className="hover:text-[#d9a85c] transition cursor-pointer">
              Instagram
            </span>
            <span className="hover:text-[#d9a85c] transition cursor-pointer">
              Twitter
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;