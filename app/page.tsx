"use client";

import { useState } from "react";
import Image from "next/image";
import { products, Product } from "../data/products";
import { ProductGrid } from "../components/ProductGrid";

type AssistantResponse = {
  answer: string;
  productIds: string[];
};

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function HomePage() {
  const [visibleIds, setVisibleIds] = useState<string[]>(
    products.map((p) => p.id)
  );
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [speechEnabled] = useState(true);
  const [isListening, setIsListening] = useState(false);

  const visibleProducts: Product[] = products.filter((p) =>
    visibleIds.includes(p.id)
  );

  function speak(text: string) {
    if (typeof window === "undefined") return;
    if (!("speechSynthesis" in window)) return;
    const utter = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
  }

  // ------------------------------------------------------------
  // FILTRO LOCALE CLIENT-SIDE (fallback)
  // ------------------------------------------------------------
  function localFilter(message: string): { answer: string; ids: string[] } {
    const lower = message.toLowerCase();
    const tokens = lower.split(/\s+/).filter((t) => t.length > 2);

    const filtered = products.filter((p) => {
      const text =
        (p.name + " " + p.description + " " + p.tags.join(" ")).toLowerCase();
      if (tokens.length === 0) return true;
      return tokens.every((token) => text.includes(token));
    });

    const ids =
      filtered.length > 0 ? filtered.map((p) => p.id) : products.map((p) => p.id);

    const answer =
      filtered.length > 0
        ? "Ho filtrato i prodotti più vicini alla tua richiesta."
        : "Non ho trovato un match preciso, ti mostro comunque tutti i prodotti.";

    return { answer, ids };
  }

  // ------------------------------------------------------------
  // handleSend (PING RIMOSSO)
  // ------------------------------------------------------------
  async function handleSend() {
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    setLoading(true);
    setMessages((prev) => [...prev, { role: "user", content: trimmed }]);
    setInput("");

    const fallback = localFilter(trimmed);
    let answer = fallback.answer;
    let nextIds = fallback.ids;

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      });

      const contentType = res.headers.get("content-type") || "";

      if (!contentType.includes("application/json")) {
        console.warn(
          "La risposta di /api/assistant non è JSON, uso filtro locale."
        );
      } else {
        let data: AssistantResponse | null = null;

        try {
          data = (await res.json()) as AssistantResponse;
        } catch (parseError) {
          console.warn("Parse JSON fallito:", { parseError });
        }

        if (data) {
          answer =
            typeof data.answer === "string" && data.answer.length > 0
              ? data.answer
              : fallback.answer;

          nextIds =
            Array.isArray(data.productIds) && data.productIds.length > 0
              ? data.productIds
              : fallback.ids;
        }
      }
    } catch (e) {
      console.warn("Errore di rete, uso fallback:", e);
    } finally {
      setVisibleIds(nextIds);
      setMessages((prev) => [...prev, { role: "assistant", content: answer }]);

      if (speechEnabled) speak(answer);

      setLoading(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSend();
    }
  }

  // ------------------------------------------------------------
  // MICROFONO
  // ------------------------------------------------------------
  async function handleMic() {
    if (typeof window === "undefined") return;

    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Riconoscimento vocale non supportato.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "it-IT";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  }

  const lastAssistantMessage = [...messages]
    .reverse()
    .find((m) => m.role === "assistant");

  return (
    <main className="min-h-screen flex flex-col bg-white text-black">
      <div className="flex-1 overflow-y-auto pb-44">
        {/* HEADER */}
        <div className="w-full max-w-lg mx-auto px-4 pt-6 pb-4 flex flex-col items-center">
          <Image
            src="/vshoplogo.jpg"
            alt="Vshop"
            width={160}
            height={50}
            className="object-contain mb-1"
            priority
          />
          <p className="text-sm text-gray-500">
            AI Personal shopper with interactive catalog
          </p>
        </div>

        {/* GRIGLIA */}
        <div className="pt-2">
          <ProductGrid products={visibleProducts} />
        </div>
      </div>

      {/* BOTTOM BAR */}
      <div className="fixed bottom-0 inset-x-0 border-t border-gray-200 bg-white/95 backdrop-blur">
        <div className="w-full max-w-lg mx-auto px-4 py-2 space-y-2">
          <div className="min-h-[52px] max-h-24 text-sm rounded-2xl border border-gray-200 bg-gray-50 p-3 overflow-y-auto">
            {loading ? (
              <span className="text-gray-400 italic">
                Vshop Assistant sta pensando…
              </span>
            ) : lastAssistantMessage ? (
              lastAssistantMessage.content
            ) : (
              <span className="text-gray-400">
                Chiedimi qualcosa: colore, stile, occasione, tipo di scarpa...
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleMic}
              className={`shrink-0 h-11 w-11 rounded-full border flex items-center justify-center transition ${
                isListening
                  ? "border-black bg-black"
                  : "border-gray-300 hover:bg-gray-100 bg-white"
              }`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className={`h-6 w-6 ${
                  isListening ? "text-white" : "text-gray-700"
                }`}
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 1 0-6 0v6a3 3 0 0 0 3 3z" />
                <path d="M19 11a1 1 0 1 0-2 0 5 5 0 0 1-10 0 1 1 0 1 0-2 0 7 7 0 0 0 6 6.92V21H9a1 1 0 1 0 0 2h6a1 1 0 1 0 0-2h-2v-3.08A7 7 0 0 0 19 11z" />
              </svg>
            </button>

            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Es. scarpe nere eleganti per l’inverno..."
              className="flex-1 h-10 rounded-full border border-gray-300 px-3 text-sm outline-none focus:border-black"
            />

            <button
              type="button"
              onClick={handleSend}
              disabled={loading}
              className="shrink-0 h-10 px-4 rounded-full bg-black text-white text-sm disabled:opacity-50"
            >
              {loading ? "..." : "Invia"}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
