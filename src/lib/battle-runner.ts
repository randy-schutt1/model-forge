import type { Battle, BattleResponse, Model, Prompt } from "./types";
import { shuffle, uid } from "./utils";

interface RunOptions {
  prompt: Pick<Prompt, "id" | "title" | "body" | "category">;
  models: Model[];
  useCase?: string;
  blindMode?: boolean;
  rubricId?: string;
  apiKey?: string;
  /** When true, run real calls via the server proxy even without a client key (server key). */
  serverMode?: boolean;
  onProgress?: (resp: BattleResponse) => void;
}

const MOCK_RESPONSES: Record<string, string> = {
  coding: `Here is a starter implementation:\n\n\`\`\`tsx\nexport function Dashboard() {\n  return (\n    <main className="grid grid-cols-12 gap-6 p-6">\n      <aside className="col-span-2"> /* sidebar */ </aside>\n      <section className="col-span-10"> /* content */ </section>\n    </main>\n  );\n}\n\`\`\`\n\nKey decisions:\n- Use App Router with server components for data fetches.\n- Tailwind tokens for theme.\n- shadcn/ui for primitives (Button, Card, Dialog).\n`,
  writing: `**Executive summary**\n\nThe research finds three key dynamics: (1) declining marginal returns from scale alone, (2) increasing importance of evaluation discipline, and (3) growing cost gap between frontier and open models. Implications include a shift toward routing systems and disciplined evaluation pipelines.\n\nKey findings:\n1. Scale matters but is no longer sufficient.\n2. Evaluation cost > training cost in production teams.\n3. Open-source models are competitive on 60% of tasks.\n4. Cost-to-quality ratios vary 10x across model families.\n5. Routing strategies outperform single-model deployments.\n`,
  reasoning: `Let's reason step by step.\n\n1. We have five friends and five constraints.\n2. From constraint (a), X must sit at position 1.\n3. From (b)+(c) together, only Y can be adjacent to X.\n4. By elimination, Z must be at position 3.\n5. ...\n\n**Answer:** X – Y – Z – W – V.\n`,
  design: `Strengths:\n- Strong type hierarchy.\n- Good use of whitespace.\n\nIssues:\n- Insufficient contrast on subhead (4.1:1, need 4.5:1).\n- Primary CTA blends with secondary; needs stronger weight.\n- No trust signals above the fold.\n- Animation feels decorative rather than functional.\n\nFix list:\n1. Bump subhead to #C4CAE8.\n2. Use solid violet on primary CTA, ghost on secondary.\n3. Add 3 logo strip above fold.\n4. Reserve motion for state changes.\n`,
  strategy: `## ICP\n- HVAC operators with 3–15 trucks, $1M–$8M revenue.\n- Owner-operator or office manager handles inbound.\n\n## Hooks\n1. "You missed 14 calls last week."\n2. "After-hours leads now answered in 6 seconds."\n3. "Your competitor across town just turned this on."\n4. "Setup in 24 hours; first booked job pays for it."\n5. "Cancel anytime in app."\n\n## Channel sequence\nLoom → cold email → SMS reply → 5-min Zoom → sandbox call.\n\n## Pricing test\n$299 vs $499 setup; $149/mo flat vs per-call.\n\n## 90-day milestones\nWeek 4: 5 paid pilots. Week 8: 12 active. Week 12: $15K MRR.\n`,
  translation: `Bismi Allah, Klemans Sila ki Toujou Mizerikodye, Sila ki ranpli ak Mizerikòd la.\nLwanj pou Allah, Senyè tout linivè...\nNou adore Ou sèlman, e nou mande èd ou sèlman.\nGide nou nan wout dwat la,\nwout sila yo Ou te beni, pa sila yo ki nan kòlè a, ni sila yo ki egare.\nAmin.\n`,
  data: `\`\`\`json\n{\n  "vendor": "Joe's Diner",\n  "date": "2026-05-21",\n  "line_items": [\n    {"name": "Burger", "qty": 1, "unit_price": 12.5, "total": 12.5},\n    {"name": "Fries",  "qty": 1, "unit_price": 4.0,  "total": 4.0},\n    {"name": "Soda",   "qty": 2, "unit_price": 2.5,  "total": 5.0}\n  ],\n  "subtotal": 21.5,\n  "tax": 1.72,\n  "total": 23.22,\n  "tip": 4.0\n}\n\`\`\`\n`,
  general: `Here is a focused response. (Mock output — connect an OpenRouter key in Settings to get real model output.)\n`
};

function estimateTokens(text: string): number {
  return Math.max(1, Math.ceil(text.length / 4));
}

function makeMockContent(model: Model, prompt: Pick<Prompt, "body" | "category">): string {
  const base =
    MOCK_RESPONSES[prompt.category] ?? MOCK_RESPONSES.general;
  return `${base}\n\n_Mock response from ${model.name} (${model.provider}). Tune model selection by connecting OpenRouter in Settings._`;
}

const TIMEOUT_MS = 60_000;

class TimeoutError extends Error {
  timeout = true;
  constructor() {
    super("Request timed out after 60s");
    this.name = "TimeoutError";
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function callOpenRouter(opts: {
  clientKey?: string;
  modelId: string;
  prompt: string;
}): Promise<{
  content: string;
  latencyMs: number;
  inputTokens: number;
  outputTokens: number;
  apiCost?: number;
}> {
  const t0 = performance.now();
  // Calls go through the same-origin proxy (/api/openrouter) so the key can be
  // server-held; the client key is forwarded only when no server key exists.
  // One retry on 429/5xx with backoff; per-attempt 60s timeout via AbortController.
  for (let attempt = 0; attempt < 2; attempt++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    try {
      const res = await fetch("/api/openrouter", {
        method: "POST",
        signal: ctrl.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: opts.modelId,
          messages: [{ role: "user", content: opts.prompt }],
          clientKey: opts.clientKey
        })
      });
      clearTimeout(timer);
      if ((res.status === 429 || res.status >= 500) && attempt === 0) {
        await sleep(800);
        continue;
      }
      if (!res.ok) {
        throw new Error(`OpenRouter ${res.status}: ${await res.text()}`);
      }
      const json = await res.json();
      const content = json?.choices?.[0]?.message?.content ?? "";
      const inputTokens = json?.usage?.prompt_tokens ?? estimateTokens(opts.prompt);
      const outputTokens = json?.usage?.completion_tokens ?? estimateTokens(content);
      const apiCost = typeof json?.usage?.cost === "number" ? json.usage.cost : undefined;
      return {
        content,
        latencyMs: Math.round(performance.now() - t0),
        inputTokens,
        outputTokens,
        apiCost
      };
    } catch (err) {
      clearTimeout(timer);
      if (err instanceof Error && err.name === "AbortError") throw new TimeoutError();
      if (attempt === 0) {
        await sleep(800);
        continue;
      }
      throw err;
    }
  }
  throw new Error("OpenRouter request failed");
}

export async function runBattle({
  prompt,
  models,
  useCase,
  blindMode = true,
  rubricId,
  apiKey,
  serverMode = false,
  onProgress
}: RunOptions): Promise<Battle> {
  const realMode = Boolean(apiKey) || serverMode;
  const battleId = uid("b");
  const createdAt = new Date().toISOString();

  // Shuffle labels for blind mode
  const labels = ["Response A", "Response B", "Response C", "Response D", "Response E", "Response F"];
  const order = shuffle(models.map((m, i) => i));

  const responses: BattleResponse[] = await Promise.all(
    models.map(async (model, idx) => {
      const label = labels[order.indexOf(idx)];
      try {
        let content: string;
        let latencyMs: number;
        let inputTokens: number;
        let outputTokens: number;
        let apiCost: number | undefined;

        if (realMode) {
          const result = await callOpenRouter({
            clientKey: apiKey,
            modelId: model.modelId,
            prompt: prompt.body
          });
          content = result.content;
          latencyMs = result.latencyMs;
          inputTokens = result.inputTokens;
          outputTokens = result.outputTokens;
          apiCost = result.apiCost;
        } else {
          // Mock: simulate latency variation per model
          const base = 1800;
          const jitter = base * (0.7 + Math.random() * 0.6);
          await new Promise((r) => setTimeout(r, Math.min(1200, jitter / 3)));
          content = makeMockContent(model, prompt);
          latencyMs = Math.round(jitter);
          inputTokens = estimateTokens(prompt.body);
          outputTokens = estimateTokens(content);
        }

        // Prefer OpenRouter's reported cost; fall back to the local pricing table.
        const estimated =
          (inputTokens / 1_000_000) * model.inputPricePerMTok +
          (outputTokens / 1_000_000) * model.outputPricePerMTok;
        const cost = apiCost != null ? apiCost : estimated;
        const costSource: "api" | "estimated" = apiCost != null ? "api" : "estimated";

        const MAX_CONTENT = 200_000; // keep the evidence, but cap pathological outputs
        const safeContent =
          content.length > MAX_CONTENT ? `${content.slice(0, MAX_CONTENT)}\n\n…[truncated — ${content.length} chars]` : content;

        const resp: BattleResponse = {
          id: uid("r"),
          battleId,
          modelId: model.id,
          label,
          content: safeContent,
          status: "ok",
          latencyMs,
          inputTokens,
          outputTokens,
          cost,
          costSource
        };
        onProgress?.(resp);
        return resp;
      } catch (err) {
        const isTimeout = !!(err && typeof err === "object" && "timeout" in err && (err as { timeout?: boolean }).timeout);
        const resp: BattleResponse = {
          id: uid("r"),
          battleId,
          modelId: model.id,
          label,
          content: "",
          status: isTimeout ? "timeout" : "failed",
          errorMessage: err instanceof Error ? err.message : String(err),
          latencyMs: 0,
          inputTokens: 0,
          outputTokens: 0,
          cost: 0,
          costSource: "estimated"
        };
        onProgress?.(resp);
        return resp;
      }
    })
  );

  const totalCost = responses.reduce((s, r) => s + r.cost, 0);
  const totalDurationMs = Math.max(0, ...responses.map((r) => r.latencyMs));

  return {
    id: battleId,
    createdAt,
    promptId: prompt.id,
    promptTitle: prompt.title,
    promptBody: prompt.body,
    promptCategory: prompt.category,
    modelIds: models.map((m) => m.id),
    responses,
    blindMode,
    status: "evaluating",
    totalCost,
    totalDurationMs,
    useCase,
    rubricId
  };
}
