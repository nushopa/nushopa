import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { PaperAirplaneIcon } from "@heroicons/react/24/solid";
import { useAskIngredientAssistantMutation } from "../../services/api";
import { useAddAssistantItemsToCartMutation } from "../../services/cart";
import useStoreStatus from "../../lib/hooks/useStoreStatus";
import { useDepartments } from "../../lib/hooks/useDepartments";
import { naira } from "./helpers";
import AnnaLogo from "../../assets/anna-logo.png";

const AnnaAvatar = ({ className = "h-7 w-7" }) => (
  <span
    className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white p-1 shadow-sm ${className}`}
  >
    <img src={AnnaLogo} alt="" className="h-full w-full object-contain" />
  </span>
);

const STORAGE_KEY = "nushopa:ingredient-chat";
const MAX_INPUT = 500;
const COOKING_IDEAS = ["Jollof rice for 4", "Egusi soup", "A quick breakfast for 2"];

// sessionStorage can throw (private mode) - never let that break the page.
const load = () => {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};
const save = (messages) => {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-30)));
  } catch {
    /* ignore */
  }
};

/** The list the assistant suggested, with the Continue button. */
function Proposal({ proposal, active, onContinue, busy, storeOpen }) {
  return (
    <div className="mt-2 overflow-hidden rounded-xl border border-gray-200 bg-white text-gray-900">
      <p className="border-b bg-gray-50 px-3 py-2 text-sm font-semibold">{proposal.title}</p>
      <ul className="divide-y px-3">
        {proposal.items.map((item) => (
          <li key={item.product_id} className="flex items-center gap-3 py-2">
            {item.image && (
              <img src={item.image} alt="" className="h-10 w-10 rounded object-cover" />
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{item.name}</p>
              <p className="text-xs text-gray-500">
                {item.quantity} × {naira(item.price)}
              </p>
            </div>
            <p className="text-sm font-semibold">{naira(item.line_total)}</p>
          </li>
        ))}
      </ul>
      <div className="border-t bg-gray-50 p-3">
        <div className="mb-2 flex justify-between text-sm">
          <span className="text-gray-600">Estimated total</span>
          <span className="font-semibold">{naira(proposal.estimated_total)}</span>
        </div>
        {active ? (
          <>
            {!storeOpen && (
              <p role="alert" className="mb-2 rounded bg-red-50 px-2 py-1.5 text-xs text-red-700">
                The market is closed right now, so you can&apos;t order yet.
              </p>
            )}
            <button
              type="button"
              onClick={() => onContinue(proposal)}
              disabled={busy || !storeOpen}
              className="h-11 w-full rounded-lg bg-mainGreen text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              {busy ? "Adding…" : "Continue"}
            </button>
            <p className="mt-2 text-xs text-gray-500">
              Continue adds these to your cart, where you can still change quantities. Want
              changes first? Just tell me.
            </p>
          </>
        ) : (
          <p className="text-xs text-gray-500">Replaced by a newer list below.</p>
        )}
      </div>
    </div>
  );
}

/** Chat with Anna, the cooking assistant. Lives on the ingredients page. */
export default function IngredientAssistant({ className = "" }) {
  const navigate = useNavigate();
  const { isOpen: storeOpen } = useStoreStatus();
  const { departments } = useDepartments();
  const [ask, { isLoading: thinking }] = useAskIngredientAssistantMutation();
  const [addItems, { isLoading: adding }] = useAddAssistantItemsToCartMutation();

  const ideas = [
    ...COOKING_IDEAS,
    "What departments do you have?",
    ...departments
      .slice(0, 4)
      .map((department) => `What do you sell in ${department.name}?`),
  ];

  const [messages, setMessages] = useState(load); // [{ role, content, proposal? }]
  const [input, setInput] = useState("");
  const scrollRef = useRef(null);

  useEffect(() => save(messages), [messages]);

  // Keep the newest message in view without scrolling the whole page.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, thinking]);

  const lastProposalIndex = messages.reduce((idx, m, i) => (m.proposal ? i : idx), -1);

  const send = async (text) => {
    const content = text.trim().slice(0, MAX_INPUT);
    if (!content || thinking) return;
    const next = [...messages, { role: "user", content }];
    setMessages(next);
    setInput("");
    try {
      const res = await ask(next.map(({ role, content: c }) => ({ role, content: c }))).unwrap();
      setMessages([
        ...next,
        { role: "assistant", content: res.reply, proposal: res.proposal || undefined },
      ]);
    } catch (err) {
      toast.error(err?.data?.message || "Anna couldn't answer. Please try again.");
      // Let them retry the same message.
      setMessages(messages);
      setInput(content);
    }
  };

  const handleContinue = async (proposal) => {
    try {
      const res = await addItems(
        proposal.items.map((i) => ({ product_id: i.product_id, quantity: i.quantity })),
      ).unwrap();
      toast.success(res?.message || "Added to your cart.");
      (res?.skipped || []).forEach((s) =>
        toast.info(`${s.name} wasn't added: ${s.reason}.`),
      );
      navigate("/cart");
    } catch (err) {
      toast.error(err?.data?.message || "Could not add these to your cart.");
    }
  };

  const clearChat = () => {
    setMessages([]);
    setInput("");
  };

  return (
    <section
      aria-label="Chat with Anna, your AI cooking assistant"
      className={`flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm ${className}`}
    >
      <header className="flex items-center justify-between gap-3 bg-mainGreen px-4 py-3 text-white">
        <div className="flex items-center gap-2.5">
          <AnnaAvatar className="h-9 w-9" />
          <div>
            <h2 className="text-sm font-semibold leading-tight">Anna</h2>
            <p className="text-xs text-green-100">Your AI cooking &amp; shopping assistant</p>
          </div>
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            onClick={clearChat}
            className="rounded-full px-3 py-1 text-xs text-green-100 hover:bg-white/10"
          >
            New chat
          </button>
        )}
      </header>

      <div
        ref={scrollRef}
        role="log"
        aria-live="polite"
        className="flex-1 space-y-3 overflow-y-auto bg-[#F3F6F1] p-4"
      >
        <div className="flex items-start gap-2">
          <AnnaAvatar />
          <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-white px-3 py-2 text-sm text-gray-800 shadow-sm">
            Hi, I&apos;m Anna! Ask me what to cook and I&apos;ll put together an ingredient list
            from what&apos;s in our store — or ask me anything about any of our departments. Press
            Continue on a list and it goes straight to your cart.
          </div>
        </div>

        {messages.length === 0 && (
          <div className="flex flex-wrap gap-2">
            {ideas.map((idea) => (
              <button
                key={idea}
                type="button"
                onClick={() => send(idea)}
                disabled={thinking}
                className="rounded-full border border-mainGreen/40 bg-white px-3 py-1.5 text-xs font-medium text-mainGreen hover:bg-mainGreen hover:text-white disabled:opacity-50"
              >
                {idea}
              </button>
            ))}
          </div>
        )}

        {messages.map((m, i) =>
          m.role === "user" ? (
            <div key={i} className="flex justify-end">
              <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-tr-sm bg-mainGreen px-3 py-2 text-sm text-white">
                {m.content}
              </p>
            </div>
          ) : (
            <div key={i} className="flex items-start gap-2">
              <AnnaAvatar />
              <div className="max-w-[92%] min-w-0">
                <p className="whitespace-pre-wrap rounded-2xl rounded-tl-sm bg-white px-3 py-2 text-sm text-gray-800 shadow-sm">
                  {m.content}
                </p>
                {m.proposal && (
                  <Proposal
                    proposal={m.proposal}
                    active={i === lastProposalIndex}
                    onContinue={handleContinue}
                    busy={adding}
                    storeOpen={storeOpen}
                  />
                )}
              </div>
            </div>
          ),
        )}

        {thinking && (
          <div className="flex items-start gap-2">
            <AnnaAvatar />
            <div className="inline-flex gap-1 rounded-2xl rounded-tl-sm bg-white px-4 py-3 shadow-sm" aria-label="Anna is typing">
              {[0, 150, 300].map((d) => (
                <span
                  key={d}
                  className="h-2 w-2 animate-bounce rounded-full bg-gray-400"
                  style={{ animationDelay: `${d}ms` }}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex items-center gap-2 border-t bg-white p-3"
      >
        <input
          type="text"
          value={input}
          maxLength={MAX_INPUT}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Anna about a dish or a department…"
          aria-label="Message Anna"
          className="h-11 min-w-0 flex-1 rounded-full border border-gray-300 px-4 text-sm outline-none focus:border-mainGreen"
        />
        <button
          type="submit"
          disabled={!input.trim() || thinking}
          aria-label="Send"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-mainGreen text-white disabled:opacity-40"
        >
          <PaperAirplaneIcon className="h-5 w-5" />
        </button>
      </form>
    </section>
  );
}
