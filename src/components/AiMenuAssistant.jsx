import { useState, useRef, useEffect } from "react";
import api from "../api/axios";
import { getMenuImageUrl } from "../utils/imageUrl";
import { useCart } from "../context/CartContext";
import { Coffee, Utensils, Gift, CircleDollarSign, Star, Send } from "lucide-react";

function AiMenuAssistant() {
  const { addToCart } = useCart();

  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [recommendations, setRecommendations] = useState([]);
  const [recommendationType, setRecommendationType] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: "bot",
      text: "👋 Hi! Welcome to Kofi Co. I can suggest single items or combos. Try: 'coffee under 200', 'sweet cold drink under 200', or 'combo under 500'.",
    },
  ]);

  const messagesEndRef = useRef(null);

  const quickActions = [
    {
      Icon: Coffee,
      title: "Find",
      sub: "Coffee",
      query: "coffee under 200",
      color: "text-purple-400",
      bg: "bg-purple-500/10",
      border: "border-purple-400/20",
      glow: "shadow-purple-500/25",
    },
    {
      Icon: Utensils,
      title: "Recommend",
      sub: "Food & Combos",
      query: "recommend food combo",
      color: "text-orange-400",
      bg: "bg-orange-500/10",
      border: "border-orange-400/20",
      glow: "shadow-orange-500/25",
    },
    {
      Icon: Gift,
      title: "Best Combos",
      sub: "in Budget",
      query: "combo under 500",
      color: "text-pink-400",
      bg: "bg-pink-500/10",
      border: "border-pink-400/20",
      glow: "shadow-pink-500/25",
    },
    {
      Icon: CircleDollarSign,
      title: "Items in",
      sub: "your Budget",
      query: "sweet cold drink under 200",
      color: "text-green-400",
      bg: "bg-green-500/10",
      border: "border-green-400/20",
      glow: "shadow-green-500/25",
    },
    {
      Icon: Star,
      title: "Bestsellers",
      sub: "Top Picks",
      query: "show bestsellers",
      color: "text-blue-400",
      bg: "bg-blue-500/10",
      border: "border-blue-400/20",
      glow: "shadow-blue-500/25",
    },
  ];

  const examples = ["coffee under 200", "sweet cold drink under 200", "combo under 500"];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, recommendations, loading]);

  const formatPrice = (price) => Number(price || 0).toFixed(2);

  const normalizeCartItem = (item) => ({
    id: item.id,
    name: item.name,
    price: Number(item.price || 0),
    image: item.image,
    image_url: item.image_url,
    category: item.category_name || item.category || "Kofi Co.",
    category_name: item.category_name || item.category || "Kofi Co.",
    description: item.description || "",
    qty: 1,
  });

  const getImageSrc = (item) => {
    if (item?.image_url) return item.image_url;
    if (item?.image) return getMenuImageUrl(item.image);
    return null;
  };

  const comboTotal = (combo) =>
    combo.items?.reduce((sum, item) => sum + Number(item.price || 0), 0) || 0;

  const addSingleItem = (item) => {
    addToCart(normalizeCartItem(item));
    setMessages((prev) => [
      ...prev,
      { id: Date.now(), type: "bot", text: `✅ ${item.name} added to cart.` },
    ]);
  };

  const addComboToCart = (combo) => {
    const items = combo.items || [];
    if (items.length === 0) return;

    items.forEach((item) => addToCart(normalizeCartItem(item)));

    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        type: "bot",
        text: `✅ Combo added to cart (${items.length} item${items.length > 1 ? "s" : ""}).`,
      },
    ]);
  };

  const removeComboItem = (comboIndex, itemId) => {
    setRecommendations((prev) =>
      prev
        .map((combo, index) => {
          if (index !== comboIndex) return combo;

          const updatedItems = (combo.items || []).filter((item) => item.id !== itemId);
          const updatedTotal = updatedItems.reduce(
            (sum, item) => sum + Number(item.price || 0),
            0
          );

          return {
            ...combo,
            items: updatedItems,
            total_price: updatedTotal,
            total: updatedTotal,
          };
        })
        .filter((combo) => (combo.items || []).length > 0)
    );
  };


  const normalizeText = (value = "") => String(value).toLowerCase().trim();

  const isBestsellerQuery = (text = "") => {
    const q = normalizeText(text);
    return (
      q.includes("bestseller") ||
      q.includes("best seller") ||
      q.includes("popular") ||
      q.includes("top pick") ||
      q.includes("for me") ||
      q.includes("personal") ||
      q.includes("recommend something for me") ||
      q.includes("suggest something for me")
    );
  };

  const getMenuItems = async () => {
    const res = await api.get("/menu-items");
    const raw = res.data?.data || res.data?.items || res.data?.menu_items || res.data || [];
    return Array.isArray(raw) ? raw : [];
  };

  const getBestsellerScore = (item = {}, index = 0) => {
    const text = `${item.name || ""} ${item.category_name || item.category || ""} ${item.description || ""}`.toLowerCase();

    let score = 1000 - index;

    if (item.is_best_seller || item.is_bestseller || item.bestseller) score += 5000;
    if (item.is_popular || item.popular || item.featured || item.is_featured) score += 4000;

    score += Number(item.sold_count || item.total_sold || item.order_count || item.sales_count || 0) * 10;
    score += Number(item.rating || item.avg_rating || 0) * 100;

    if (text.includes("best") || text.includes("popular")) score += 700;
    if (text.includes("coffee") || text.includes("burger") || text.includes("cake") || text.includes("cold coffee")) score += 180;

    return score;
  };

  const buildBestsellerRecommendations = async () => {
    const menuItems = await getMenuItems();

    const results = menuItems
      .filter((item) => Number(item.price || 0) > 0)
      .map((item, index) => ({
        ...item,
        ai_badge: "Bestseller",
        reason: "A customer-favorite pick from Kofi Co.",
        bestseller_score: getBestsellerScore(item, index),
      }))
      .sort((a, b) => b.bestseller_score - a.bestseller_score)
      .slice(0, 5);

    if (results.length === 0) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          type: "bot",
          text: "I could not find bestseller items right now. Try coffee under 200 or combo under 500.",
        },
      ]);
      return;
    }

    setRecommendationType("bestseller");
    setRecommendations(results);
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now() + 1,
        type: "bot",
        text: "⭐ Here are our bestseller items for you:",
      },
    ]);
  };

  const askAssistant = async (userText) => {
    if (!userText.trim() || loading) return;

    setMessages((prev) => [...prev, { id: Date.now(), type: "user", text: userText }]);
    setLoading(true);
    setError("");
    setRecommendations([]);
    setRecommendationType("");

    try {
      if (isBestsellerQuery(userText)) {
        await buildBestsellerRecommendations();
        return;
      }

      const response = await api.post("/ai/menu-recommendation", { query: userText });
      const data = response.data;

      if (data.type === "combo" && (data.combos || data.recommendations)?.length > 0) {
        const combos = data.combos || data.recommendations;
        setRecommendationType("combo");
        setRecommendations(combos);
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 1,
            type: "bot",
            text: `🎁 Found ${combos.length} combo suggestion${combos.length > 1 ? "s" : ""} for you:`,
          },
        ]);
      } else if (data.type === "single" && data.recommendations?.length > 0) {
        setRecommendationType("single");
        setRecommendations(data.recommendations);
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 1,
            type: "bot",
            text: `✨ Found ${data.recommendations.length} item${data.recommendations.length > 1 ? "s" : ""} for you:`,
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 1,
            type: "bot",
            text: data.message || "No matches found. Try another preference or budget.",
          },
        ]);
      }
    } catch (err) {
      console.error("AI Menu Recommendation Error:", err);
      setError("Unable to fetch recommendations.");
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          type: "bot",
          text: "Sorry, something went wrong. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
      setQuery("");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    askAssistant(query.trim());
  };

  const handleQuickPrompt = (text) => {
    setQuery(text);
    askAssistant(text);
  };

  return (
    <>
      {!isOpen && (
        <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-1.5">
          <div className="relative">
            <div className="absolute -inset-2 rounded-full bg-[#d9a85c]/30 blur-lg animate-pulse"></div>
            <button
              onClick={() => setIsOpen(true)}
              className="relative w-16 h-16 rounded-full bg-linear-to-br from-[#ffe08a] via-[#d9a85c] to-[#b9832f] text-black shadow-[0_0_24px_rgba(217,168,92,0.65)] hover:scale-110 active:scale-95 transition flex items-center justify-center text-2xl border-2 border-white/20 animate-bounce"
              aria-label="Open AI Menu Assistant"
            >
              🤖
            </button>
            <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-red-500 rounded-full border-2 border-white animate-ping"></span>
            <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-red-500 rounded-full border-2 border-white"></span>
          </div>

          <button
            onClick={() => setIsOpen(true)}
            className="bg-[#120c08] border border-[#d9a85c]/50 text-[#f7c76b] px-3 py-1.5 rounded-full shadow-lg text-xs font-black hover:bg-[#d9a85c] hover:text-black transition"
          >
            Talk to Kofi ✨
          </button>
        </div>
      )}

      {isOpen && (
        <div className="fixed bottom-5 right-5 z-50 w-[calc(100vw-20px)] max-w-[410px] h-[610px] max-h-[86vh] flex flex-col rounded-[26px] border border-[#d9a85c]/45 bg-[#070503]/96 backdrop-blur-2xl shadow-[0_0_35px_rgba(217,168,92,0.22)] overflow-hidden">
          <div className="relative px-4 py-3.5 border-b border-[#d9a85c]/20 bg-[radial-gradient(circle_at_top_left,rgba(217,168,92,0.20),transparent_42%),linear-gradient(135deg,#120c08,#070503)]">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#d9a85c]/10 blur-3xl rounded-full"></div>

            <div className="relative flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative w-12 h-12 rounded-full bg-gradient-to-br from-[#ffe08a] to-[#d9a85c] p-0.5 shadow-[0_0_18px_rgba(217,168,92,0.5)] flex-shrink-0">
                  <div className="w-full h-full rounded-full bg-[#140d08] flex items-center justify-center text-2xl">
                    🤖
                  </div>
                  <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-green-400 border-[3px] border-[#120c08]"></span>
                </div>

                <div className="min-w-0">
                  <p className="text-[#d9a85c] text-[10px] font-black uppercase tracking-[0.22em]">
                    AI Assistant
                  </p>
                  <h3 className="text-white font-black text-lg leading-tight truncate max-w-[245px]">
                    Menu Recommendations
                  </h3>
                  <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-[#d9a85c]/30 bg-[#d9a85c]/10 px-2.5 py-0.5 text-[#f7c76b] text-[10px] font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></span>
                    Always here to help
                  </div>
                </div>
              </div>

              <button
                onClick={() => setIsOpen(false)}
                className="w-10 h-10 rounded-full bg-white/10 border border-white/10 flex items-center justify-center text-[#f7c76b] hover:text-black hover:bg-[#d9a85c] transition text-xl flex-shrink-0"
                aria-label="Close AI Menu Assistant"
              >
                ✕
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-3 no-scrollbar bg-[radial-gradient(circle_at_center,rgba(217,168,92,0.07),transparent_46%)]">
            <div className="rounded-[20px] border border-[#d9a85c]/18 bg-white/[0.045] p-3 shadow-inner">
              <div className="rounded-[18px] border border-[#d9a85c]/20 bg-gradient-to-br from-white/10 to-white/5 p-3">
                <div className="flex gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-purple-500/20 border border-purple-300/20 flex items-center justify-center flex-shrink-0 text-sm">
                    👋
                  </div>
                  <div>
                    <h4 className="text-white font-black text-base">Hi! Welcome to Kofi Co.</h4>
                    <p className="text-white/65 text-xs mt-1.5 leading-relaxed">
                      I can suggest single items or combos. Try <span className="text-[#f7c76b] font-bold">coffee under 200</span>, <span className="text-[#f7c76b] font-bold">sweet cold drink under 200</span>, or <span className="text-[#f7c76b] font-bold">combo under 500</span>.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-3">
                <p className="text-[#f7c76b] text-xs font-black mb-2">✨ I can help you with:</p>
                <div className="grid grid-cols-5 gap-2">
                  {quickActions.map((action) => {
                    const Icon = action.Icon;
                    return (
                      <button
                        key={action.title + action.sub}
                        onClick={() => handleQuickPrompt(action.query)}
                        disabled={loading}
                        className={`h-[78px] rounded-xl border ${action.border} bg-white/[0.035] hover:bg-white/[0.07] hover:border-[#d9a85c]/45 transition flex flex-col items-center justify-center text-center px-1 disabled:opacity-60 group`}
                      >
                        <div className={`mb-1.5 w-8 h-8 rounded-lg ${action.bg} ${action.color} flex items-center justify-center shadow-lg ${action.glow} group-hover:scale-110 transition`}>
                          <Icon size={23} strokeWidth={2.2} />
                        </div>
                        <p className="text-white text-[8.5px] leading-tight font-semibold">{action.title}</p>
                        <p className="text-white text-[8.5px] leading-tight font-semibold">{action.sub}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-white/10">
                <p className="text-[#f7c76b] text-xs font-black mb-2">⭐ Popular Examples</p>
                <div className="flex flex-wrap gap-2">
                  {examples.map((example) => (
                    <button
                      key={example}
                      onClick={() => handleQuickPrompt(example)}
                      disabled={loading}
                      className="rounded-full border border-white/10 bg-black/25 px-2.5 py-1.5 text-white/75 text-[10px] hover:text-black hover:bg-[#d9a85c] transition disabled:opacity-60"
                    >
                      “{example}”
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {messages.slice(1).map((msg) => (
              <div key={msg.id} className={`flex ${msg.type === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3 py-2.5 text-xs leading-relaxed shadow-lg ${msg.type === "user"
                      ? "bg-gradient-to-br from-[#f7c76b] to-[#d9a85c] text-black rounded-br-sm font-semibold"
                      : "bg-white/10 border border-white/10 text-white/90 rounded-bl-sm"
                    }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}



            {loading && (
              <div className="flex justify-start">
                <div className="bg-white/10 border border-white/10 rounded-2xl rounded-bl-sm px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[#d9a85c] text-[11px] font-bold">Kofi is thinking</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-[#d9a85c] animate-bounce"></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-[#d9a85c] animate-bounce" style={{ animationDelay: "150ms" }}></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-[#d9a85c] animate-bounce" style={{ animationDelay: "300ms" }}></span>
                  </div>
                </div>
              </div>
            )}

            {recommendations.length > 0 && (
              <div className="space-y-2.5 mt-1">
                {recommendations.map((rec, index) => {
                  const isCombo = recommendationType === "combo" || Array.isArray(rec.items);

                  if (isCombo) {
                    const items = rec.items || [];
                    const total = comboTotal(rec);

                    return (
                      <div key={rec.key || index} className="rounded-[20px] border border-[#d9a85c]/25 bg-gradient-to-br from-white/10 to-white/[0.04] p-2.5 space-y-2.5 shadow-[0_0_16px_rgba(217,168,92,0.08)]">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-[#d9a85c] font-black text-[10px] uppercase tracking-wider">
                              🎁 {rec.combo_name || "Recommended Combo"}
                            </p>
                            <p className="text-white/70 text-[10px] mt-1">
                              Total: <span className="text-[#f7c76b] font-black">৳ {formatPrice(total)}</span>
                            </p>
                          </div>

                          <button onClick={() => addComboToCart(rec)} className="shrink-0 rounded-full bg-gradient-to-br from-[#f7c76b] to-[#d9a85c] px-3 py-1.5 text-black text-[10px] font-black hover:scale-105 active:scale-95 transition shadow-lg">
                            Add Combo
                          </button>
                        </div>

                        {items.map((item) => {
                          const imgSrc = getImageSrc(item);

                          return (
                            <div key={item.id} className="flex gap-2.5 items-center p-2 bg-black/25 border border-white/10 rounded-2xl">
                              <div className="w-12 h-12 rounded-xl bg-[#15100b] border border-[#d9a85c]/20 overflow-hidden flex-shrink-0">
                                {imgSrc ? <img src={imgSrc} alt={item.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-lg text-[#d9a85c]">☕</div>}
                              </div>

                              <div className="flex-1 min-w-0">
                                <p className="text-[#d9a85c] text-[8px] font-black uppercase tracking-wider">
                                  {item.category_name || item.ai_group || "Item"}
                                </p>
                                <h4 className="text-white font-black text-xs truncate">{item.name}</h4>
                                <p className="text-white/50 text-[10px] line-clamp-2">{item.description}</p>
                                <p className="text-[#f7c76b] font-black text-xs mt-0.5">৳ {formatPrice(item.price)}</p>
                              </div>

                              <button onClick={() => removeComboItem(index, item.id)} className="w-7 h-7 rounded-full bg-red-500/15 text-red-300 hover:bg-red-500/25 flex items-center justify-center text-xs transition" title="Remove this item from combo">
                                ✕
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    );
                  }

                  const item = rec;
                  const imgSrc = getImageSrc(item);

                  return (
                    <div key={item.id ?? index} className="rounded-[20px] border border-[#d9a85c]/20 bg-gradient-to-br from-white/10 to-white/[0.04] p-2.5 flex gap-2.5 shadow-[0_0_16px_rgba(217,168,92,0.08)]">
                      <div className="w-16 h-16 rounded-xl bg-[#15100b] border border-[#d9a85c]/20 overflow-hidden flex-shrink-0">
                        {imgSrc ? <img src={imgSrc} alt={item.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-lg text-[#d9a85c]">☕</div>}
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-[#d9a85c] text-[9px] font-black uppercase tracking-wider">
                          {item.category_name || "Category"}
                        </p>
                        <h4 className="text-white font-black text-sm leading-tight truncate">{item.name}</h4>
                        <p className="text-white/50 text-[10px] mt-1 line-clamp-2">{item.description}</p>
                        {recommendationType === "bestseller" && (
                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                            {item.match_score && (
                              <span className="rounded-full bg-blue-500/15 border border-blue-400/20 px-2 py-0.5 text-[9px] font-black text-blue-200">
                                {item.match_score}% match
                              </span>
                            )}
                            {item.reason && (
                              <span className="text-[9px] text-white/45">{item.reason}</span>
                            )}
                          </div>
                        )}
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <p className="text-[#f7c76b] font-black text-sm">৳ {formatPrice(item.price)}</p>
                          <button onClick={() => addSingleItem(item)} className="bg-gradient-to-br from-[#f7c76b] to-[#d9a85c] text-black px-3 py-1.5 rounded-full text-[10px] font-black hover:scale-105 active:scale-95 transition shadow-lg">
                            Add +
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {error && <div className="text-red-400 text-xs text-center">{error}</div>}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSubmit} className="p-3 border-t border-[#d9a85c]/15 bg-[#0e0905]">
            <div className="relative">
              <input
                type="text"
                placeholder="Type your preference here..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full rounded-2xl border border-[#d9a85c]/35 bg-black/35 px-3.5 py-3 pr-12 text-white text-xs placeholder:text-white/35 focus:border-[#f7c76b] focus:outline-none shadow-[0_0_16px_rgba(217,168,92,0.10)]"
              />
              <button type="submit" disabled={loading} className="absolute right-2 top-1/2 -translate-y-1/2 w-8.5 h-8.5 rounded-full bg-gradient-to-br from-[#f7c76b] to-[#d9a85c] text-black font-black hover:scale-105 active:scale-95 transition disabled:opacity-60 flex items-center justify-center" aria-label="Send message">
                <Send size={16} fill="currentColor" />
              </button>
            </div>

            <button type="submit" disabled={loading} className="w-full rounded-2xl bg-gradient-to-br from-[#ffe08a] via-[#d9a85c] to-[#b9832f] py-2.5 text-black text-xs font-black hover:brightness-110 mt-2.5 disabled:opacity-60 shadow-[0_8px_20px_rgba(217,168,92,0.22)]">
              {loading ? "Searching..." : "✨ Send"}
            </button>

            <div className="mt-2 flex items-center justify-between text-[9.5px] text-white/45 gap-2">
              <span className="text-green-300 truncate">🛡 Secure • Fast • Personalized</span>
              <span className="shrink-0">Powered by <b className="text-white/70">Kofi Co.</b> ☕</span>
            </div>
          </form>
        </div>
      )}
    </>
  );
}

export default AiMenuAssistant;
