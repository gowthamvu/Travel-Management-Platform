import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, Compass, Send, Sparkles, X } from 'lucide-react';
import { tourmateApi } from '../services/api';
import { HOME_DESTINATIONS } from '../utils/homeData';

const INITIAL_MESSAGE = {
  id: 'bot-welcome',
  sender: 'bot',
  text: "Hi! I'm TourMate Assistant. Ask me about destinations (like Udaipur, Alleppey, Rishikesh, Coorg, Darjeeling), hotel budgets, weather, or day-wise trip plans!",
  links: [
    { label: 'Explore All 20 Places', to: '/destinations' },
    { label: 'Smart Trip Planner', to: '/planner' },
  ],
  suggestions: [
    'Best beaches to visit',
    'Hotels under ₹4000 in Coorg',
    'Plan 3 days in Udaipur',
    'Weather in Darjeeling',
  ],
};

function buildOfflineReply(text) {
  const lowered = text.toLowerCase();
  const match = HOME_DESTINATIONS.find(
    (d) =>
      lowered.includes(d.id) ||
      lowered.includes(d.city.toLowerCase()) ||
      lowered.includes(d.state.toLowerCase())
  );
  if (match) {
    return {
      reply: `${match.name} (${match.state}) is rated ★ ${match.rating}. ${match.description} Best season: ${match.bestSeason}.`,
      links: [
        { label: `Open ${match.city} Guide`, to: `/destinations/${match.id}` },
        { label: 'Plan Trip', to: `/planner?destination=${match.id}` },
      ],
      suggestions: ['Best beaches to visit', 'Show trending destinations'],
    };
  }
  return {
    reply:
      'Explore our 20 curated destinations across India—including Coorg, Udaipur, Alleppey, Hampi, Rishikesh, and Darjeeling. Start the Flask backend for live catalog, hotel budget, and itinerary chat answers!',
    links: [
      { label: 'Browse Destinations', to: '/destinations' },
      { label: 'Open Trip Planner', to: '/planner' },
    ],
    suggestions: ['Tell me about Udaipur', 'Tell me about Alleppey'],
  };
}

export default function TourMateChatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const endRef = useRef(null);

  useEffect(() => {
    if (open && endRef.current) {
      endRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  const sendMessage = async (rawText) => {
    const text = (rawText ?? input).trim();
    if (!text || sending) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      const res = await tourmateApi.sendChatMessage(text);
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          sender: 'bot',
          text: res.reply,
          links: res.links || [],
          suggestions: res.suggestions || [],
        },
      ]);
    } catch {
      const fallback = buildOfflineReply(text);
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          sender: 'bot',
          text: fallback.reply,
          links: fallback.links,
          suggestions: fallback.suggestions,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  const latestBotSuggestions =
    [...messages].reverse().find((m) => m.sender === 'bot' && m.suggestions?.length)?.suggestions ||
    [];

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open ? (
        <div
          className="flex h-[500px] w-[350px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-sand-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900 sm:w-[390px]"
          role="dialog"
          aria-label="TourMate Travel Assistant Chatbot"
        >
          {/* Header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-forest-800 via-forest-700 to-coastal-600 px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold leading-tight">TourMate Assistant</h2>
                <p className="flex items-center gap-1 text-[11px] text-sky-100">
                  <Sparkles className="h-3 w-3" /> Smart Travel Chatbot
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chatbot"
              className="rounded-xl p-1.5 text-white/80 hover:bg-white/15 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4 dark:bg-slate-950">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-sm ${
                    msg.sender === 'user'
                      ? 'bg-forest-700 text-white dark:bg-coastal-600'
                      : 'border border-sand-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'
                  }`}
                >
                  <p>{msg.text}</p>
                  {msg.links?.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-sand-100 pt-2 dark:border-slate-800">
                      {msg.links.map((lnk) => (
                        <Link
                          key={lnk.to}
                          to={lnk.to}
                          onClick={() => setOpen(false)}
                          className="inline-flex items-center gap-1 rounded-lg bg-forest-50 px-2.5 py-1 text-[11px] font-semibold text-forest-700 hover:bg-forest-100 dark:bg-slate-800 dark:text-sky-300 dark:hover:bg-slate-700"
                        >
                          <Compass className="h-3 w-3" />
                          {lnk.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {sending && (
              <div className="inline-block rounded-2xl border border-sand-200 bg-white px-3.5 py-2 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                Thinking...
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Quick Suggestion Chips */}
          {latestBotSuggestions.length > 0 && (
            <div className="flex gap-1.5 overflow-x-auto border-t border-sand-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900">
              {latestBotSuggestions.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => sendMessage(chip)}
                  className="shrink-0 rounded-full border border-forest-200 bg-forest-50 px-2.5 py-1 text-[11px] font-semibold text-forest-700 hover:bg-forest-100 dark:border-slate-700 dark:bg-slate-800 dark:text-sky-300 dark:hover:bg-slate-700"
                >
                  {chip}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-sand-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about places, hotels, weather..."
              className="input-surface flex-1 px-3 py-2 text-xs"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Send chat message"
              className="btn-primary px-3 py-2 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open TourMate travel chatbot"
          className="group flex items-center gap-2.5 rounded-full bg-gradient-to-r from-forest-700 to-coastal-600 px-4 py-3 text-sm font-semibold text-white shadow-xl transition-transform hover:scale-105"
        >
          <Bot className="h-5 w-5" />
          <span className="hidden sm:inline">Ask TourMate</span>
        </button>
      )}
    </div>
  );
}
