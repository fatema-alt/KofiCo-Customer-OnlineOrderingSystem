import React from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

// Images
import heroImg from "../assets/images/ourstory.png";
import coffee1 from "../assets/images/coffee1.png";
import coffee2 from "../assets/images/coffee2.png";
import coffee3 from "../assets/images/coffee3.png";
import coffee4 from "../assets/images/coffee4.png";
import bakery from "../assets/images/bakery.png";
import cafe from "../assets/images/resturant.png";
import burger from "../assets/images/burger.png"; // keep name burger


export default function OurStory() {
  const journeyCards = [coffee1, coffee2, cafe, bakery, burger];
  const momentsGallery = [coffee1, coffee2, coffee3, coffee4, bakery, burger];

  return (
    <main className="min-h-screen bg-[#050302] text-white body-font">
      <Navbar />

{/* Hero Section with Stats */}
<section
  className="relative px-6 pt-48 pb-48 bg-[#050302] animate-fade-up"
  style={{
    backgroundImage: `url(${heroImg})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
  }}
>
  {/* Text Overlay */}
  <div className="max-w-7xl mx-auto text-center text-white bg-black/50 p-10 rounded-3xl relative z-10">
    <p className="section-label-font text-[#d9a85c] tracking-widest text-sm font-extrabold uppercase">
      Our Story
    </p>
    <h1 className="section-heading-font text-5xl sm:text-6xl lg:text-7xl font-black mt-4 tracking-tight leading-none">
      Every Cup Has a Story.
    </h1>
    <p className="italic text-[#d9a85c] text-2xl mt-2">
      Ours Started with Passion.
    </p>
    <p className="mt-6 max-w-3xl mx-auto text-white/80 leading-relaxed font-medium text-lg">
      Kofi Co. was born from a simple love for great coffee and good company.
      What started as a small passion project has grown into a place where every cup tells a story and every bite feels like home.
    </p>
    <button className="mt-8 bg-[#d9a85c] text-black font-bold px-6 py-3 rounded-full shadow-lg hover:bg-[#f2c46f] transition transform hover:scale-105">
      Explore Our Journey →
    </button>
  </div>

  
</section>

      {/* Journey Cards */}
   <section className="px-6 pb-24 bg-[#050302]">
  <div className="max-w-7xl mx-auto text-center mb-12 animate-fade-up">
    <p className=" pt-15 section-heading-font text-[#d9a85c] tracking-widest text-sm font-extrabold uppercase ">
      The Journey
    </p>
    <h2 className="section-heading-font text-2xl sm:text-4xl font-black mt-2 text-white">
      From a Simple Idea to Something Beautiful
    </h2>
    <p className="text-white/60 mt-2 max-w-2xl mx-auto text-lg">
      It all started with a simple idea — to create a space where people could enjoy honest coffee, delicious bites, and meaningful moments.
    </p>
  </div>

  <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-6 animate-fade-up">
    {[coffee1, coffee2, cafe, bakery].map((img, index) => (
      <div
        key={index}
        className="bg-white/5 border border-[#d9a85c]/15 rounded-3xl p-6 shadow-2xl hover:shadow-[#d9a85c]/20 transition transform hover:scale-105"
      >
        <img
          src={img}
          alt={`Journey ${index + 1}`}
          className="rounded-2xl object-cover w-full h-48 mb-4"
          loading="lazy"
        />
        <h3 className="card-heading-font text-xl font-black mb-2 text-white">
          {index === 0 && "The Beginning"}
          {index === 1 && "The Craft"}
          {index === 2 && "The Community"}
          {index === 3 && "The Purpose"}
        </h3>
        <p className="card-text-font text-white/60 text-sm">
          {index === 0 &&
            "A small passion project with a big dream and a love for coffee."}
          {index === 1 &&
            "Every cup is crafted with care, quality ingredients, and heart."}
          {index === 2 &&
            "A place for everyone to connect, relax, and feel at home."}
          {index === 3 &&
            "To serve more than just coffee — to serve experiences."}
        </p>
      </div>
    ))}
  </div>
</section>

      {/* Values Section */}
      <section className="px-6 py-24 bg-[#050302]">
      <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center animate-fade-up">
        {/* Left: Text + Icons */}
        <div className="flex flex-col gap-6">
          <h2 className="section-heading-font text-4xl font-black tracking-tight">
            What We Stand For
          </h2>
          <div className="flex flex-col gap-4">
            <p className="flex items-center gap-3">
              <span className="text-[#d9a85c] text-2xl">♦</span>
              <span className="text-white/60 text-lg">
                Quality First: From bean to cup, only the best.
              </span>
            </p>
            <p className="flex items-center gap-3">
              <span className="text-[#d9a85c] text-2xl">♥</span>
              <span className="text-white/60 text-lg">
                Made with Love: Every drink and bite crafted with care.
              </span>
            </p>
            <p className="flex items-center gap-3">
              <span className="text-[#d9a85c] text-2xl">🌿</span>
              <span className="text-white/60 text-lg">
                Sustainability: Caring for our planet as much as our coffee.
              </span>
            </p>
          </div>
          <button className="mt-6 bg-[#d9a85c] text-black px-6 py-3 rounded-full font-bold shadow-lg hover:bg-[#f2c46f] transition">
            Sustainability at Kofi Co. →
          </button>
        </div>

        {/* Right: Background Image */}
        <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-[#d9a85c]/15">
          <img
            src={cafe}
            alt="Cafe Interior"
            className="w-full h-96 object-cover rounded-3xl"
            loading="lazy"
          />
          {/* Optional: Overlay quote */}
          <div className="absolute bottom-6 left-6 bg-black/50 rounded-xl p-4 text-white/80 max-w-xs text-sm">
            <p className="italic">
              “We don't just serve coffee, we create moments that stay with you.”
            </p>
            <p className="mt-2 font-bold text-[#d9a85c]">– Kofi Co.</p>
          </div>
        </div>
      </div>
    </section>

      {/* Moments Gallery */}
     <section className="px-6 py-24 bg-[#050302]">
      {/* Heading */}
      <div className="max-w-7xl mx-auto text-center animate-fade-up">
        <p className="section-label-font text-[#d9a85c] tracking-widest text-sm font-extrabold uppercase">
          A Few Moments We're Proud Of
        </p>
        <h2 className="section-heading-font text-4xl sm:text-5xl font-black mt-2 text-white">
          Be a Part of Our Story
        </h2>
        <p className="text-white/60 mt-2 text-lg">
          Great coffee. Good vibes. Better together.
        </p>
      </div>

      {/* Horizontal Scroll Gallery */}
      <div className="max-w-7xl mx-auto relative mt-10 animate-fade-up">
        <div className="flex gap-4 overflow-x-auto scroll-smooth py-4 px-4 no-scrollbar">
          {momentsGallery.map((img, i) => (
            <div
              key={i}
              className="relative rounded-3xl shrink-0 w-48 h-48 overflow-hidden shadow-lg hover:shadow-[#d9a85c]/30 transition transform hover:scale-105"
            >
              <img
                src={img}
                alt={`Moment ${i + 1}`}
                className="w-full h-full object-cover rounded-3xl"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/40 via-transparent to-transparent opacity-70"></div>
            </div>
          ))}
        </div>

        {/* Left Fade */}
        <div className="absolute top-0 left-0 w-16 h-full bg-linear-to-r from-[#050302] to-transparent pointer-events-none"></div>
        {/* Right Fade */}
        <div className="absolute top-0 right-0 w-16 h-full bg-linear-to-l from-[#050302] to-transparent pointer-events-none"></div>
      </div>

      {/* CTA Button */}
      <div className="max-w-7xl mx-auto text-center mt-10 animate-fade-up">
        <button className="bg-[#d9a85c] text-black px-6 py-3 rounded-full font-bold shadow-lg hover:bg-[#f2c46f] transition">
          Visit Us Today!
        </button>
      </div>
    </section>

      <Footer />
    </main>
  );
}