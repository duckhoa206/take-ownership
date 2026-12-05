import { useEffect, useRef, useState, type FormEvent } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { askCatalog } from '../api';

type Turn = { question: string; reply: string; source: 'gemini' | 'catalog' };

export default function CatalogAssistant({ hidden }: { hidden: boolean }) {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [turns, setTurns] = useState<Turn[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const messages = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && !hidden) input.current?.focus({ preventScroll: true });
  }, [open, hidden]);

  useEffect(() => {
    if (messages.current) messages.current.scrollTop = messages.current.scrollHeight;
  }, [open, turns, pending]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = question.trim();
    if (!message || pending) return;
    setPending(true);
    setError('');
    try {
      const history = turns.slice(-4).map(({ question, reply }) => ({ question, reply: reply.slice(0, 3000) }));
      const result = await askCatalog(message, history);
      setTurns((current) => [...current.slice(-9), { question: message, ...result }]);
      setQuestion('');
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Không thể tư vấn lúc này.');
    } finally {
      setPending(false);
      input.current?.focus({ preventScroll: true });
    }
  }

  function close() {
    setOpen(false);
    launcher.current?.focus();
  }

  if (hidden) return null;

  return (
    <div className="fixed right-4 bottom-4 z-[45] flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      {open && (
        <section
          id="catalog-assistant"
          aria-labelledby="catalog-assistant-title"
          onKeyDown={(event) => { if (event.key === 'Escape') close(); }}
          className="flex max-h-[min(32rem,calc(100svh-10rem))] w-[min(26rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-[#073B4C]/10 bg-white shadow-xl"
        >
          <header className="flex items-center justify-between gap-3 border-b border-[#073B4C]/10 px-5 py-4">
            <h2 id="catalog-assistant-title" className="text-base font-semibold text-[#073B4C]">Trợ lý chọn thiết bị</h2>
            <button type="button" aria-label="Đóng trợ lý" onClick={close} className="rounded-lg p-2 text-[#466570] hover:bg-[#F0F4F5]">
              <X size={18} aria-hidden="true" />
            </button>
          </header>
          <div ref={messages} role="log" aria-live="polite" aria-label="Hội thoại" className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4">
            {turns.length === 0 && (
              <p className="mr-6 rounded-xl bg-[#F0F4F5] px-3 py-2 text-sm leading-relaxed text-[#073B4C]">
                Chào bạn! Bạn đang tìm thiết bị gì? Mình có thể giúp bạn xem giá, pin và hàng còn trong shop.
              </p>
            )}
            {turns.map((turn, index) => (
              <div key={index} className="space-y-2">
                <p className="ml-6 rounded-xl bg-[#E2FBF4] px-3 py-2 text-sm text-[#073B4C]">{turn.question}</p>
                <div className="mr-6 rounded-xl bg-[#F0F4F5] px-3 py-2">
                  <p className="mb-1 text-xs font-semibold text-[#466570]">{turn.source === 'gemini' ? 'Trợ lý · Gemini' : 'Trợ lý'}</p>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap break-words text-[#073B4C]">{turn.reply}</p>
                </div>
              </div>
            ))}
            {pending && (
              <div className="space-y-2">
                <p className="ml-6 rounded-xl bg-[#E2FBF4] px-3 py-2 text-sm text-[#073B4C]">{question.trim()}</p>
                <p role="status" className="mr-6 rounded-xl bg-[#F0F4F5] px-3 py-2 text-sm text-[#466570]">Đang trả lời…</p>
              </div>
            )}
          </div>
          <form onSubmit={submit} className="border-t border-[#073B4C]/10 px-4 py-3">
            {error && <p role="alert" className="mb-2 text-sm text-[#9A2B26]">{error}</p>}
            <div className="flex gap-2">
              <input
                ref={input}
                aria-label="Câu hỏi cho trợ lý"
                placeholder="Hỏi về shop hoặc thiết bị"
                value={question}
                maxLength={500}
                readOnly={pending}
                onChange={(event) => setQuestion(event.target.value)}
                className="min-w-0 flex-1 rounded-xl border border-[#073B4C]/15 bg-white px-3 py-2.5 text-sm"
              />
              <button
                type="submit"
                disabled={!question.trim() || pending}
                className="rounded-xl bg-[#06D6A0] px-4 py-2 text-sm font-semibold text-[#073B4C] disabled:opacity-50"
              >
                Gửi
              </button>
            </div>
          </form>
        </section>
      )}
      <button
        ref={launcher}
        type="button"
        aria-expanded={open}
        aria-controls="catalog-assistant"
        onClick={() => setOpen((value) => !value)}
        className="inline-flex items-center gap-2 rounded-xl bg-[#073B4C] px-4 py-3 text-sm font-semibold text-white shadow-md"
      >
        <MessageCircle size={18} aria-hidden="true" />
        Tư vấn sản phẩm
      </button>
    </div>
  );
}
