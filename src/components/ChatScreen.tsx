import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Send, Headphones, ShieldCheck } from 'lucide-react';
import { ChatThread } from '../types/reloka';

interface ChatScreenProps {
  threads: ChatThread[];
  activeThreadId: string | null;
  onSelectThread: (threadId: string | null) => void;
  onSendMessage: (threadId: string, text: string) => void;
}

const QUICK_REPLIES = [
  'Posisi di mana Mas?',
  'Sudah di depan gang kost ya Mas',
  'Tolong hati-hati barang pecah belah',
  'Saya turun ke lantai 1 sekarang',
];

export const ChatScreen: React.FC<ChatScreenProps> = ({
  threads,
  activeThreadId,
  onSelectThread,
  onSendMessage,
}) => {
  const [draft, setDraft] = useState('');
  const [avatarFailed, setAvatarFailed] = useState<Record<string, boolean>>({});
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const activeThread = threads.find((t) => t.id === activeThreadId) || null;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [activeThread?.messages.length]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !draft.trim()) return;
    onSendMessage(activeThread.id, draft.trim());
    setDraft('');
  };

  if (activeThread) {
    return (
      <div className="flex h-full flex-col bg-[#F8FAFC] dark:bg-slate-950">
        {/* Chat Room Header */}
        <div className="flex h-14 shrink-0 items-center gap-3 border-b border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 px-3">
          <button
            type="button"
            onClick={() => onSelectThread(null)}
            aria-label="Kembali ke daftar chat"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          {activeThread.avatarUrl && !avatarFailed[activeThread.id] ? (
            <img
              src={activeThread.avatarUrl}
              alt={activeThread.name}
              referrerPolicy="no-referrer"
              onError={() => setAvatarFailed((prev) => ({ ...prev, [activeThread.id]: true }))}
              className="h-9 w-9 rounded-xl object-cover border border-slate-200 dark:border-slate-700"
            />
          ) : (
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950 text-[#2563EB] dark:text-blue-400">
              <Headphones className="h-4 w-4" />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <h2 className="truncate text-sm font-bold text-[#0F172A] dark:text-slate-100">
              {activeThread.name}
            </h2>
            <p className="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {activeThread.role}
            </p>
          </div>
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3 no-scrollbar">
          {activeThread.messages.map((msg) => {
            if (msg.sender === 'system') {
              return (
                <div key={msg.id} className="flex justify-center">
                  <span className="flex items-center gap-1 text-[11px] font-medium text-slate-400">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {msg.text}
                  </span>
                </div>
              );
            }
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-xs ${
                    isUser
                      ? 'rounded-br-sm bg-[#2563EB] text-white'
                      : 'rounded-bl-sm bg-white dark:bg-slate-900 text-[#0F172A] dark:text-slate-100 border border-slate-100 dark:border-slate-800'
                  }`}
                >
                  {msg.text}
                </div>
                <span className="mt-1 text-[10px] text-slate-400 tabular-nums">
                  {msg.timestamp}
                </span>
              </div>
            );
          })}
        </div>

        {/* Quick Replies */}
        <div className="shrink-0 bg-white/90 dark:bg-slate-900/95 px-3 pt-2 pb-1 border-t border-slate-100 dark:border-slate-800">
          <div className="flex gap-1.5 overflow-x-auto pb-1.5 no-scrollbar">
            {QUICK_REPLIES.map((qr) => (
              <button
                key={qr}
                type="button"
                onClick={() => onSendMessage(activeThread.id, qr)}
                className="shrink-0 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-950/60 hover:text-[#2563EB] hover:border-blue-200 whitespace-nowrap"
              >
                {qr}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form onSubmit={handleSubmit} className="flex items-center gap-2 pb-2 pt-1">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Tulis pesan untuk driver..."
              className="h-11 flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 text-xs text-[#0F172A] dark:text-slate-100 placeholder:text-slate-400 focus:border-[#2563EB] focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              aria-label="Kirim pesan"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#2563EB] text-white shadow-sm disabled:opacity-40 active:scale-95"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 pt-4 pb-6">
      <h1 className="text-xl font-extrabold text-[#0F172A] dark:text-slate-100">Pesan & Chat</h1>
      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
        Koordinasi langsung dengan mitra driver dan tim bantuan
      </p>

      <div className="mt-4 space-y-2.5">
        {threads.map((thread) => {
          const lastMsg = thread.messages[thread.messages.length - 1];
          return (
            <button
              key={thread.id}
              type="button"
              onClick={() => onSelectThread(thread.id)}
              className="flex w-full items-center gap-3 rounded-2xl bg-white dark:bg-slate-900 p-3.5 text-left shadow-sm border border-slate-100 dark:border-slate-800 transition-colors hover:border-blue-200 dark:hover:border-blue-800 active:scale-[0.99]"
            >
              {thread.avatarUrl && !avatarFailed[thread.id] ? (
                <img
                  src={thread.avatarUrl}
                  alt={thread.name}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarFailed((prev) => ({ ...prev, [thread.id]: true }))}
                  className="h-12 w-12 shrink-0 rounded-2xl object-cover border border-slate-200 dark:border-slate-700"
                />
              ) : (
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-950 text-[#2563EB] dark:text-blue-400">
                  <Headphones className="h-5 w-5" />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-bold text-[#0F172A] dark:text-slate-100">
                    {thread.name}
                  </p>
                  <span className="shrink-0 text-[10px] font-medium text-slate-400 tabular-nums">
                    {lastMsg?.timestamp}
                  </span>
                </div>
                <p className="text-[11px] font-semibold text-[#2563EB] dark:text-blue-400">
                  {thread.role}
                </p>
                <div className="mt-0.5 flex items-center justify-between gap-2">
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {lastMsg?.text}
                  </p>
                  {thread.unread > 0 && (
                    <span className="flex h-5 min-w-[20px] shrink-0 items-center justify-center rounded-full bg-[#F59E0B] px-1.5 text-[10px] font-bold tabular-nums text-white">
                      {thread.unread}
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
