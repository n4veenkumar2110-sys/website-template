import { FormEvent, useEffect, useRef, useState } from 'react';
import { MessageSquare, Send, Sparkles, X } from 'lucide-react';
import { useAtelier } from '../../context/AtelierContext';

interface ChatMsg {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  isError?: boolean;
}

export function ChatWidget() {
  const { db, navigate } = useAtelier();
  const brandName = db.brand?.studioName || 'Northfield';
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: 'init',
      sender: 'bot',
      text: `Welcome to ${brandName} Studio. Ask about fixed scopes, pricing tiers, delivery timelines, or project fit.`,
    },
  ]);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, loading]);

  if (!db.flags.chatbotDemo) return null;

  const localFaqFallback = (query: string): string => {
    const words = query
      .toLowerCase()
      .split(/\W+/)
      .filter((w) => w.length > 2);
    const corpus = [
      ...db.faqs.map((f) => ({ title: f.question, text: f.answer })),
      ...db.services.map((s) => ({
        title: s.title,
        text: `${s.title} starts from ${s.startingPrice} (${s.timeline}): ${s.summary}`,
      })),
      ...db.pricingTiers.map((t) => ({
        title: t.name,
        text: `${t.name} (${t.badge}) is $${t.priceAmount.toLocaleString()} ${t.priceSuffix}: ${t.summary}`,
      })),
    ];

    let bestText = '';
    let bestScore = 0;
    for (const item of corpus) {
      const hay = `${item.title} ${item.text}`.toLowerCase();
      const score = words.reduce((acc, w) => acc + (hay.includes(w) ? 1 : 0), 0);
      if (score > bestScore) {
        bestScore = score;
        bestText = item.text;
      }
    }
    return bestScore > 0
      ? bestText
      : 'No exact FAQ entry matched. Share your domain on the Contact page for a one-day partner response.';
  };

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    const query = input.trim();
    if (!query || loading) return;
    const userMsg: ChatMsg = { id: `u-${Date.now()}`, sender: 'user', text: query };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');

    if (!db.flags.aiTools) {
      const botMsg: ChatMsg = {
        id: `b-${Date.now()}`,
        sender: 'bot',
        text: localFaqFallback(query),
      };
      setMessages((prev) => [...prev, botMsg]);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/ai/concierge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: query }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            sender: 'bot',
            text: data.error || 'AI Studio Guide is currently unavailable.',
            isError: true,
          },
        ]);
        return;
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          sender: 'bot',
          text: data.reply || 'Feel free to send a detailed brief on the Contact page.',
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'bot',
          text: 'Network error reaching Studio Guide API.',
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? 'Close studio guide assistant' : 'Open studio guide assistant'}
        aria-expanded={open}
        className="fixed bottom-5 right-5 z-40 w-13 h-13 rounded-full bg-[var(--ink)] text-[var(--paper)] flex items-center justify-center shadow-xl border border-[var(--rule-strong)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] transition-colors"
      >
        {open ? <X className="w-5 h-5" /> : <MessageSquare className="w-5 h-5" />}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Studio guide assistant"
          className="fixed bottom-20 right-5 z-40 w-[min(360px,calc(100vw-40px))] bg-[var(--surface)] text-[var(--ink)] border border-[var(--rule-strong)] shadow-2xl flex flex-col max-h-[68vh]"
          style={{ borderRadius: 'var(--r)' }}
        >
          <div className="px-4 py-3 border-b border-[var(--rule)] flex items-center justify-between">
            <div>
              <div className="font-display text-lg leading-tight flex items-center gap-1.5">
                <span>{brandName} Guide</span>
                {db.flags.aiTools && <Sparkles className="w-3.5 h-3.5 text-[var(--accent-display)]" />}
              </div>
              <div className="font-mono-label text-[var(--mute)]">
                {db.flags.aiTools ? 'AI Scope & FAQ Concierge' : 'Instant FAQ Lookup'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1 text-[var(--mute)] hover:text-[var(--ink)]"
              aria-label="Close chat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div ref={logRef} className="p-4 overflow-y-auto flex-1 space-y-3 min-h-[190px] atelier-scroll">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`px-3 py-2.5 text-sm leading-relaxed max-w-[90%] ${
                  m.sender === 'user'
                    ? 'ml-auto bg-[var(--accent)] text-[var(--accent-ink)]'
                    : m.isError
                      ? 'mr-auto bg-[var(--paper-2)] text-[var(--hot)] border border-[var(--hot)]/30'
                      : 'mr-auto bg-[var(--paper-2)] text-[var(--ink)]'
                }`}
                style={{ borderRadius: 'var(--r-sm)' }}
              >
                {m.text}
              </div>
            ))}
            {loading && (
              <div
                className="mr-auto px-3 py-2 text-xs text-[var(--mute)] bg-[var(--paper-2)]"
                style={{ borderRadius: 'var(--r-sm)' }}
              >
                Thinking with Gemini...
              </div>
            )}
          </div>

          <div className="px-4 py-2 border-t border-[var(--rule)] flex items-center justify-between text-xs text-[var(--mute)]">
            <span>{db.flags.aiTools ? 'Grounded in live site data' : 'Local FAQ index'}</span>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                navigate({ page: 'contact' });
              }}
              className="underline underline-offset-2 hover:text-[var(--ink)]"
            >
              Send full brief
            </button>
          </div>

          <form onSubmit={handleSend} className="p-3 border-t border-[var(--rule)] flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask pricing, timeline, deliverables..."
              aria-label="Ask a studio FAQ question"
              className="flex-1 px-3 py-2 text-sm bg-[var(--paper)] border border-[var(--rule)] focus:outline-none focus:border-[var(--ink)]"
              style={{ borderRadius: 'var(--r-sm)' }}
            />
            <button
              type="submit"
              disabled={loading}
              aria-label="Send message"
              className="px-3.5 py-2 bg-[var(--ink)] text-[var(--paper)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] transition-colors disabled:opacity-60"
              style={{ borderRadius: 'var(--r-sm)' }}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
