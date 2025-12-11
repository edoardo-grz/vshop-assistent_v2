// app/api/assistant/route.ts
import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { products } from "../../../data/products";

type Product = {
  id: string;
  name: string;
  description: string;
  price: string;
  imageUrl: string;
  productUrl: string;
  tags: string[];
};

type ExtendedProduct = Product & { priceValue: number };

const catalog: Product[] = products as Product[];

// --- Helpers ----------------------------------------------------

// Estrae il valore numerico dal campo prezzo (es. "€185" -> 185)
function parsePriceValue(price: string): number {
  const digits = price.replace(/[^\d]/g, "");
  const value = parseInt(digits, 10);
  return Number.isNaN(value) ? 0 : value;
}

// Riconosce vincoli di prezzo nel messaggio utente
// Esempi gestiti:
// - "sopra 200", "più di 200", "oltre 200"
// - "sotto 200", "meno di 200"
// - "tra 150 e 200", "fra 150 e 200", "da 150 a 200"
function parsePriceFilter(message: string): { min?: number; max?: number } {
  const lower = message.toLowerCase();
  const nums = (message.match(/\d+/g) || []).map((n) => parseInt(n, 10));
  if (!nums.length) return {};

  // Intervallo: tra X e Y / fra X e Y / da X a Y
  if (
    /(tra|fra|da)\s+\d+/.test(lower) &&
    nums.length >= 2
  ) {
    const [a, b] = nums;
    const min = Math.min(a, b);
    const max = Math.max(a, b);
    return { min, max };
  }

  // Sopra / oltre / più di
  if (
    /(sopra|oltre|più di|maggiore di|piu di)/.test(lower) &&
    nums.length >= 1
  ) {
    return { min: nums[0] };
  }

  // Sotto / meno di / inferiore a
  if (/(sotto|meno di|inferiore a)/.test(lower) && nums.length >= 1) {
    return { max: nums[0] };
  }

  // Default: se c'è un solo numero senza parole chiave, non imponiamo vincoli
  return {};
}

// Applica il filtro di prezzo ad una lista di prodotti estesi
function filterByPrice(
  items: ExtendedProduct[],
  range: { min?: number; max?: number }
): ExtendedProduct[] {
  const { min, max } = range;
  if (min == null && max == null) return items;

  return items.filter((p) => {
    if (min != null && p.priceValue < min) return false;
    if (max != null && p.priceValue > max) return false;
    return true;
  });
}

// ---------------------------------------------------------------
// GET per test rapido da browser: /api/assistant
// ---------------------------------------------------------------
export async function GET() {
  return NextResponse.json({ status: "ok" }, { status: 200 });
}

// ---------------------------------------------------------------
// POST: logica principale
// ---------------------------------------------------------------
export async function POST(req: NextRequest) {
  const apiKey = process.env.OPENAI_API_KEY;

  console.log(
    "[assistant] OPENAI_KEY prefix:",
    apiKey ? apiKey.slice(0, 5) : "undefined"
  );

  try {
    const body = await req.json().catch(() => ({}));
    const message = typeof body.message === "string" ? body.message.trim() : "";

    // Estendiamo il catalogo con priceValue numerico
    const extendedCatalog: ExtendedProduct[] = catalog.map((p) => ({
      ...p,
      priceValue: parsePriceValue(p.price),
    }));

    // Parsing dei vincoli di prezzo nel messaggio
    const priceFilter = parsePriceFilter(message);

    // Nessun messaggio → tutti i prodotti
    if (!message) {
      return NextResponse.json(
        {
          answer:
            "Dimmi colore, stile, occasione o fascia di prezzo e ti suggerisco alcuni modelli.",
          productIds: extendedCatalog.map((p) => p.id),
        },
        { status: 200 }
      );
    }

    const lower = message.toLowerCase();

    // Caso "tutti i prodotti / mostra tutto / tutto il catalogo"
    const askAllRegex =
      /(tutti i prodotti|tutto il catalogo|mostra tutto|fammi vedere tutto|vedere tutti i prodotti)/i;

    if (askAllRegex.test(lower) && !priceFilter.min && !priceFilter.max) {
      return NextResponse.json(
        {
          answer: "Ti mostro l’intero catalogo.",
          productIds: extendedCatalog.map((p) => p.id),
        },
        { status: 200 }
      );
    }

    // Se NON abbiamo la key OpenAI → fallback basato solo su prezzo
    if (!apiKey) {
      console.warn("[assistant] NO OPENAI_API_KEY, fallback locale.");
      const priceFiltered = filterByPrice(extendedCatalog, priceFilter);
      if (!priceFiltered.length) {
        return NextResponse.json(
          {
            answer:
              "Non ho prodotti che rispettano i vincoli di prezzo richiesti.",
            productIds: extendedCatalog.map((p) => p.id),
          },
          { status: 200 }
        );
      }
      return NextResponse.json(
        {
          answer:
            "Ti mostro i prodotti che rispettano il filtro di prezzo richiesto.",
          productIds: priceFiltered.map((p) => p.id),
        },
        { status: 200 }
      );
    }

    const client = new OpenAI({ apiKey });

    const systemPrompt = `
Sei Vshop Assistant, un personal shopper di lusso.

Hai:
1. La richiesta dell'utente (di solito in italiano).
2. Un elenco di prodotti con: id, name, description, price, priceValue (numero in euro), tags.

DEVI restituire SOLO un JSON valido:

{
  "answer": "frase breve in italiano (max 25 parole)",
  "productIds": ["id1", "id2", "..."]
}

Regole per "productIds":
- Rispetta SEMPRE i vincoli di prezzo deducibili dal testo (es. sopra/sotto/tra X e Y euro) usando il campo priceValue.
- Se la richiesta implica chiaramente "tutti i prodotti" senza vincoli di prezzo, metti tutti gli id.
- Altrimenti:
  - scegli da 1 a 4 prodotti realmente rilevanti (id presenti nel catalogo);
  - per richieste molto specifiche (tipo + colore + persona/occasione) preferisci 1–2 modelli precisi;
  - per richieste generiche scegli 2–4 modelli versatili.
- Considera colore, tipo (mocassini, stivaletti, barca...), occasione (sera, ufficio, casual, inverno, città...), stile (elegante, chunky, classico, streetwear...), persona a cui sono destinati.
- Accetta sinonimi (es. "nere"/"nero"/"black"; "leopardate"/"leopard"/"animalier").
- Se non riesci a trovare modelli che rispettano i vincoli di prezzo o stile, puoi restituire un array vuoto: il server gestirà il fallback.

Regole per "answer":
- Una sola frase, tono naturale da stylist, massimo 25 parole.
- Spiega brevemente perché hai scelto quei modelli (colore, stile, occasione, persona, eventuale fascia di prezzo).
- Varia l’espressione: non usare sempre la stessa formula.
- Nessun testo fuori dal JSON.
`.trim();

    const userPayload = {
      userMessage: message,
      products: extendedCatalog.map((p) => ({
        id: p.id,
        name: p.name,
        description: p.description,
        price: p.price,
        priceValue: p.priceValue,
        tags: p.tags,
      })),
    };

    let parsed: { answer?: string; productIds?: string[] } = {};
    let usedOpenAI = false;

    try {
      const completion = await client.chat.completions.create({
        model: "gpt-4o-mini",
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: JSON.stringify(userPayload) },
        ],
      });

      const content = completion.choices[0]?.message?.content ?? "{}";
      console.log("[assistant] RAW OPENAI CONTENT:", content);
      parsed = JSON.parse(content);
      usedOpenAI = true;
    } catch (err) {
      console.error("[assistant] OPENAI ERROR:", err);
      parsed = {};
    }

    const rawIds = Array.isArray(parsed.productIds) ? parsed.productIds : [];

    // Mappa id -> prodotto esteso
    const idMap = new Map<string, ExtendedProduct>();
    extendedCatalog.forEach((p) => idMap.set(p.id, p));

    // Prodotti scelti dall'AI e presenti nel catalogo
    let aiChosen: ExtendedProduct[] = rawIds
      .map((id) => idMap.get(id))
      .filter((p): p is ExtendedProduct => !!p);

    // Applichiamo il filtro di prezzo server-side
    let priceFilteredFromAI = filterByPrice(aiChosen, priceFilter);

    let productIds: string[] = [];
    let priceConstraintImpossible = false;

    if (priceFilter.min != null || priceFilter.max != null) {
      if (priceFilteredFromAI.length > 0) {
        // Ci sono modelli scelti dall'AI che rispettano il prezzo
        productIds = priceFilteredFromAI.map((p) => p.id);
      } else {
        // Nessuno dei prodotti scelti dall'AI rispetta il prezzo:
        // proviamo tutti i prodotti con solo filtro prezzo
        const allMatchingByPrice = filterByPrice(extendedCatalog, priceFilter);
        if (allMatchingByPrice.length > 0) {
          productIds = allMatchingByPrice.map((p) => p.id);
        } else {
          // Nessun prodotto nel catalogo rispetta il vincolo di prezzo
          priceConstraintImpossible = true;
          productIds = extendedCatalog.map((p) => p.id); // per non svuotare la griglia
        }
      }
    } else {
      // Nessun filtro prezzo: usiamo i risultati AI, se vuoti → tutto il catalogo
      if (aiChosen.length > 0) {
        productIds = aiChosen.map((p) => p.id);
      } else {
        productIds = extendedCatalog.map((p) => p.id);
      }
    }

    let baseAnswer: string;

    if (priceConstraintImpossible) {
      baseAnswer =
        "Non ho prodotti che rispettano il prezzo richiesto; ti mostro comunque tutto il catalogo.";
    } else if (
      typeof parsed.answer === "string" &&
      parsed.answer.trim().length > 0
    ) {
      baseAnswer = parsed.answer.trim();
    } else if (productIds.length === extendedCatalog.length) {
      baseAnswer = "Ti mostro tutto il catalogo disponibile.";
    } else {
      baseAnswer = "Ho selezionato alcuni modelli adatti alla tua richiesta.";
    }

    if (!usedOpenAI) {
      console.warn("[assistant] Risposta senza OpenAI (fallback/logica locale).");
    }

    return NextResponse.json(
      {
        answer: baseAnswer,
        productIds,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("[assistant] Chat API error (outer catch):", error);
    return NextResponse.json(
      {
        answer:
          "C’è stato un problema tecnico, ti mostro tutto il catalogo per sicurezza.",
        productIds: catalog.map((p) => p.id),
      },
      { status: 200 }
    );
  }
}
