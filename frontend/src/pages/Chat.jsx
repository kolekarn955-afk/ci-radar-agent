import React, { useEffect, useRef, useState } from 'react';
import { api } from '../lib/api.js';
import { Card, Pill, Topbar } from '../components/Shell.jsx';

const SUGGESTIONS = [
  'What are the top 3 competitor weaknesses right now?',
  'Should I raise the price on Nimbus AirBuds Pro 3? Why?',
  'Which competitor is most vulnerable on battery?',
  'Summarize this week\'s negative sentiment for Apex Pulse X1.',
  'Give me a promo plan against Vortex Wave Mini.'
];

export default function Chat() {
  const [provider, setProvider] = useState(null);
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "Hi, I'm Radar. Ask me anything about competitor pricing, sentiment, or where to push next. I only answer from the live snapshot." }
  ]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    api.provider().then(setProvider).catch(() => {});
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, busy]);

  async function send(text) {
    const q = (text ?? input).trim();
    if (!q) return;
    setMessages((m) => [...m, { role: 'user', content: q }]);
    setInput('');
    setBusy(true);
    try {
      const history = messages.slice(-6); // keep last turns for context
      const out = await api.chat({ question: q, history });
      setMessages((m) => [...m, { role: 'assistant', content: out.answer, meta: { provider: out.provider, model: out.model } }]);
    } catch (e) {
      setMessages((m) => [...m, { role: 'assistant', content: `⚠️ ${e.message}` }]);
    }
    setBusy(false);
  }

  return (
    <div className="space-y-6">
      <Topbar
        title="Q&A Assistant"
        subtitle={
          provider
            ? `Provider: ${provider.provider} · Model: ${provider.model}${provider.configured ? '' : ' (token missing — offline mode)'}`
            : 'Connecting to provider…'
        }
        right={
          provider && (
            <Pill tone={provider.configured ? 'good' : 'warn'}>
              {provider.configured ? '● live' : '● offline'}
            </Pill>
          )
        }
      />

      <Card className="!p-0 overflow-hidden">
        <div ref={scrollRef} className="h-[480px] overflow-auto p-5 space-y-3 bg-soft-mesh">
          {messages.map((m, i) => (
            <Bubble key={i} role={m.role} content={m.content} meta={m.meta} />
          ))}
          {busy && (
            <div className="flex items-center gap-2 text-bark-500 text-sm">
              <span className="h-2 w-2 rounded-full bg-sky-500 animate-bounce" />
              <span className="h-2 w-2 rounded-full bg-sky-500 animate-bounce [animation-delay:120ms]" />
              <span className="h-2 w-2 rounded-full bg-sky-500 animate-bounce [animation-delay:240ms]" />
              Radar is thinking…
            </div>
          )}
        </div>
        <div className="border-t border-sky-100 bg-white p-3 flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && send()}
            placeholder="Ask about competitor pricing, sentiment, gaps…"
            className="flex-1 rounded-xl border border-sky-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-300"
          />
          <button className="btn-primary" onClick={() => send()} disabled={busy || !input.trim()}>
            Send
          </button>
        </div>
      </Card>

      <div className="flex flex-wrap gap-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => send(s)}
            className="btn-ghost text-xs"
          >{s}</button>
        ))}
      </div>
    </div>
  );
}

function Bubble({ role, content, meta }) {
  const isUser = role === 'user';
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
          isUser
            ? 'bg-sky-600 text-white rounded-br-sm shadow-soft-lg'
            : 'bg-white border border-sky-100 text-bark-800 rounded-bl-sm'
        }`}
      >
        {!isUser && meta && (
          <div className="text-[10px] uppercase tracking-widest text-sky-700 mb-1">
            {meta.provider} · {meta.model}
          </div>
        )}
        {content}
      </div>
    </div>
  );
}
