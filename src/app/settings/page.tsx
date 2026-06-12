"use client";

import { useEffect, useRef, useState } from "react";
import {
  Key,
  Wallet,
  Bell,
  Users,
  CreditCard,
  Shield,
  Trash2,
  Save,
  Eye,
  EyeOff,
  Check,
  AlertTriangle,
  Sparkles,
  Settings as SettingsIcon,
  KeyRound,
  Database,
  FileDown,
  FileUp,
  Activity,
  ShieldCheck
} from "lucide-react";
import { useStore } from "@/lib/store";
import { useToast } from "@/components/ui/toast";
import { APP_VERSION } from "@/lib/constants";
import { STATE_VERSION, migrateState } from "@/lib/migrate";
import { PageHeader } from "@/components/shell/page-header";
import { IconBadge } from "@/components/ui/icon";
import { cn, formatDate } from "@/lib/utils";

type Tab =
  | "general"
  | "api"
  | "billing"
  | "notifications"
  | "team"
  | "billing-info"
  | "privacy"
  | "danger";

const TABS: { id: Tab; label: string }[] = [
  { id: "general", label: "General" },
  { id: "api", label: "API & Providers" },
  { id: "billing", label: "Budget" },
  { id: "notifications", label: "Notifications" },
  { id: "team", label: "Team" },
  { id: "billing-info", label: "Billing" },
  { id: "privacy", label: "Privacy & Data" },
  { id: "danger", label: "Danger Zone" }
];

export default function SettingsPage() {
  const store = useStore();
  const { settings, updateSettings, resetAll, models, prompts, battles, rubrics, importState } = store;
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [tab, setTab] = useState<Tab>("general");

  async function importFile(file: File) {
    try {
      const text = await file.text();
      const envelope = JSON.parse(text);
      const raw = envelope?.state ?? envelope;
      if (!raw || typeof raw !== "object") throw new Error("Unrecognized file");
      if (!window.confirm("Importing will replace your current data. Continue?")) return;
      importState(migrateState(raw));
      toast.push("Data imported successfully.", "success");
    } catch (err) {
      toast.push(err instanceof Error ? `Import failed: ${err.message}` : "Import failed.", "error");
    }
  }

  function exportData() {
    const envelope = {
      version: STATE_VERSION,
      exportedAt: new Date().toISOString(),
      state: {
        models: store.models,
        prompts: store.prompts,
        battles: store.battles,
        settings: store.settings,
        notifications: store.notifications,
        savedSetups: store.savedSetups,
        rubrics: store.rubrics,
        demoMode: store.demoMode,
        lastSyncedAt: store.lastSyncedAt
      }
    };
    const blob = new Blob([JSON.stringify(envelope, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `model-forge-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.push("Exported your data to JSON.", "success");
  }

  // Real account metrics derived from the actual stored payload.
  const storageBytes =
    typeof JSON !== "undefined"
      ? JSON.stringify({ models, prompts, battles, settings }).length
      : 0;
  const storageKb = (storageBytes / 1024).toFixed(1);
  const firstBattleDate = battles.length
    ? battles.reduce((min, b) => (b.createdAt < min ? b.createdAt : min), battles[0].createdAt)
    : null;
  const [apiInput, setApiInput] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<"ok" | "fail" | null>(null);
  const [hasServerKey, setHasServerKey] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/openrouter")
      .then((r) => r.json())
      .then((j) => {
        if (!cancelled) setHasServerKey(Boolean(j?.serverKey));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  function saveKey() {
    if (!apiInput.trim()) return;
    const masked = apiInput.length > 8
      ? `${apiInput.slice(0, 4)}…${apiInput.slice(-4)}`
      : "••••";
    updateSettings({ openRouterKey: apiInput.trim(), openRouterKeyMasked: masked });
    setApiInput("");
    setTestResult(null);
  }

  function removeKey() {
    if (settings.confirmBeforeDeleting && !confirm("Remove the OpenRouter API key? Battles will use mock mode.")) return;
    updateSettings({ openRouterKey: undefined, openRouterKeyMasked: undefined });
    setTestResult(null);
  }

  async function testKey() {
    if (!settings.openRouterKey) return;
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch("https://openrouter.ai/api/v1/models", {
        headers: { Authorization: `Bearer ${settings.openRouterKey}` }
      });
      setTestResult(res.ok ? "ok" : "fail");
      toast.push(res.ok ? "OpenRouter key verified." : "Key did not verify.", res.ok ? "success" : "error");
    } catch {
      setTestResult("fail");
      toast.push("Could not reach OpenRouter.", "error");
    } finally {
      setTesting(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        greeting="Configuration"
        title="Settings"
        description="Customize your experience and manage your preferences."
        actions={
          <span className="flex items-center gap-1.5 rounded-xl border border-border-subtle bg-bg-card px-3 py-1.5 text-xs text-text-muted">
            <Check size={13} className="text-status-success" /> All changes saved automatically
          </span>
        }
      />

      <div className="grid grid-cols-12 gap-6">
        <section className="col-span-12 lg:col-span-9 space-y-4">
          <div className="panel p-2">
            <div className="flex flex-wrap items-center gap-1">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs transition",
                    tab === t.id
                      ? "bg-brand-violet/15 text-brand-glow border border-brand-violet/40"
                      : "border border-transparent text-text-secondary hover:bg-bg-hover/60"
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {tab === "general" && (
            <div className="space-y-4">
              <Card title="Profile" icon={<Users size={14} />}>
                <FieldGrid>
                  <Field label="Display name">
                    <input
                      className="input"
                      placeholder="Your name"
                      value={settings.profile.displayName}
                      onChange={(e) => updateSettings({ profile: { displayName: e.target.value } })}
                    />
                  </Field>
                </FieldGrid>
                <p className="mt-2 text-[11px] text-text-muted">
                  Used for the dashboard greeting and the top-bar avatar.
                </p>
              </Card>

              <Card title="Display preferences" icon={<SettingsIcon size={14} />}>
                <FieldGrid>
                  <Field label="Default landing page">
                    <select className="input" value={settings.defaultLandingPage} onChange={(e) => updateSettings({ defaultLandingPage: e.target.value as any })}>
                      <option value="dashboard">Dashboard</option>
                      <option value="models">Models</option>
                      <option value="prompts">Prompts</option>
                      <option value="arena">Battle Arena</option>
                    </select>
                  </Field>
                  <Field label="Date format">
                    <select className="input" value={settings.dateFormat} onChange={(e) => updateSettings({ dateFormat: e.target.value })}>
                      <option value="MMM D, YYYY">May 23, 2026</option>
                      <option value="YYYY-MM-DD">2026-05-23</option>
                      <option value="DD/MM/YYYY">23/05/2026</option>
                    </select>
                  </Field>
                  <Field label="Timezone">
                    <select className="input" value={settings.timezone} onChange={(e) => updateSettings({ timezone: e.target.value })}>
                      <option>America/New_York</option>
                      <option>America/Los_Angeles</option>
                      <option>UTC</option>
                      <option>Europe/London</option>
                      <option>Europe/Paris</option>
                    </select>
                  </Field>
                  <Field label="Time format">
                    <select className="input" value={settings.timeFormat} onChange={(e) => updateSettings({ timeFormat: e.target.value as any })}>
                      <option value="12h">12-hour</option>
                      <option value="24h">24-hour</option>
                    </select>
                  </Field>
                </FieldGrid>
              </Card>

              <Card title="Defaults" icon={<Sparkles size={14} />}>
                <FieldGrid>
                  <Field label="Default blind mode">
                    <select
                      className="input"
                      value={settings.defaultBlindMode ? "on" : "off"}
                      onChange={(e) => updateSettings({ defaultBlindMode: e.target.value === "on" })}
                    >
                      <option value="on">On — hide identities until submit</option>
                      <option value="off">Off — show identities</option>
                    </select>
                  </Field>
                  <Field label="Default scoring rubric">
                    <select className="input" value={settings.defaultRubric} onChange={(e) => updateSettings({ defaultRubric: e.target.value })}>
                      {rubrics.map((r) => (
                        <option key={r.id} value={r.id}>{r.name}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Default model filter">
                    <select className="input" value={settings.defaultPromptCategory} onChange={(e) => updateSettings({ defaultPromptCategory: e.target.value as any })}>
                      {["coding", "writing", "reasoning", "design", "strategy", "translation", "data", "general"].map((c) => (
                        <option key={c} value={c} className="capitalize">{c}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Default response display">
                    <select className="input" value={settings.defaultResponseFormat} onChange={(e) => updateSettings({ defaultResponseFormat: e.target.value as any })}>
                      <option value="side">Side-by-side</option>
                      <option value="stack">Stacked</option>
                    </select>
                  </Field>
                </FieldGrid>
              </Card>

              <Card title="Behavior" icon={<Activity size={14} />}>
                <FieldGrid>
                  <Toggle label="Confirm before deleting" value={settings.confirmBeforeDeleting} onChange={(v) => updateSettings({ confirmBeforeDeleting: v })} />
                  <Toggle label="Show cost estimates" value={settings.showCostEstimates} onChange={(v) => updateSettings({ showCostEstimates: v })} />
                  <Toggle label="Enable animations" value={settings.enableAnimations} onChange={(v) => updateSettings({ enableAnimations: v })} />
                </FieldGrid>
              </Card>
            </div>
          )}

          {tab === "api" && (
            <div className="space-y-4">
              <Card title="OpenRouter API key" icon={<KeyRound size={14} />}>
                {hasServerKey && (
                  <div className="mb-3 flex items-center gap-2 rounded-xl border border-status-success/30 bg-status-success/10 p-3 text-sm text-status-success">
                    <ShieldCheck size={14} />
                    <span>Server key active (recommended) — requests use the key from <code>.env.local</code>, never the browser.</span>
                  </div>
                )}
                {settings.openRouterKeyMasked ? (
                  <div className="rounded-xl border border-status-success/30 bg-status-success/10 p-3 text-sm text-status-success">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <Check size={14} />
                        <span>Connected — {settings.openRouterKeyMasked}</span>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={testKey} disabled={testing} className="btn-ghost text-xs">
                          {testing ? "Testing…" : "Test connection"}
                        </button>
                        <button onClick={removeKey} className="btn-danger text-xs">
                          <Trash2 size={12} /> Remove
                        </button>
                      </div>
                    </div>
                    {testResult === "ok" && (
                      <div className="mt-2 text-xs text-status-success">✓ Verified.</div>
                    )}
                    {testResult === "fail" && (
                      <div className="mt-2 text-xs text-status-danger">Key did not verify.</div>
                    )}
                  </div>
                ) : (
                  <div className="rounded-xl border border-status-warning/30 bg-status-warning/10 p-3 text-sm text-status-warning">
                    <div className="flex items-center gap-2">
                      <AlertTriangle size={14} />
                      <span>Currently in mock mode. Add an OpenRouter key to run real battles.</span>
                    </div>
                  </div>
                )}
                <div className="mt-4 flex items-center gap-2">
                  <div className="relative flex-1">
                    <Key size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                    <input
                      type={showKey ? "text" : "password"}
                      className="input pl-9"
                      placeholder="sk-or-v1-…"
                      value={apiInput}
                      onChange={(e) => setApiInput(e.target.value)}
                    />
                  </div>
                  <button onClick={() => setShowKey((v) => !v)} className="btn-ghost p-2">
                    {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                  <button onClick={saveKey} className="btn-primary">
                    <Save size={14} /> Save
                  </button>
                </div>
                <p className="mt-2 text-[11px] text-text-muted">
                  Stored in your browser and forwarded through this app&apos;s proxy to OpenRouter. For best security,
                  set <code>OPENROUTER_API_KEY</code> in <code>.env.local</code> so the key never leaves the server.
                </p>
              </Card>

              <Card title="Provider preferences" icon={<Database size={14} />}>
                <p className="text-xs text-text-muted">
                  Provider preferences and fallback ordering will appear here in a future release.
                </p>
              </Card>
            </div>
          )}

          {tab === "billing" && (
            <Card title="Monthly budget & guardrails" icon={<Wallet size={14} />}>
              <FieldGrid>
                <Field label="Monthly budget (USD)">
                  <input
                    type="number"
                    className="input"
                    value={settings.monthlyBudget}
                    onChange={(e) => updateSettings({ monthlyBudget: parseFloat(e.target.value) || 0 })}
                  />
                </Field>
                <Field label="Warning threshold (%)">
                  <input
                    type="number"
                    className="input"
                    value={settings.warningThresholdPct}
                    onChange={(e) => updateSettings({ warningThresholdPct: parseFloat(e.target.value) || 0 })}
                  />
                </Field>
                <Field label="Expensive test threshold (USD)">
                  <input
                    type="number"
                    step="0.01"
                    className="input"
                    value={settings.expensiveTestThreshold}
                    onChange={(e) => updateSettings({ expensiveTestThreshold: parseFloat(e.target.value) || 0 })}
                  />
                </Field>
                <Toggle
                  label="Hard stop at budget"
                  value={settings.hardStop}
                  onChange={(v) => updateSettings({ hardStop: v })}
                />
              </FieldGrid>
            </Card>
          )}

          {tab === "notifications" && (
            <Card title="Notifications" icon={<Bell size={14} />}>
              <p className="text-xs text-text-muted mb-3">
                Choose which events appear in the in-app notification bell.
              </p>
              <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                <Toggle
                  label="Battle completed"
                  value={settings.notifications.battleCompleted}
                  onChange={(v) => updateSettings({ notifications: { ...settings.notifications, battleCompleted: v } })}
                />
                <Toggle
                  label="Budget threshold reached"
                  value={settings.notifications.budgetThreshold}
                  onChange={(v) => updateSettings({ notifications: { ...settings.notifications, budgetThreshold: v } })}
                />
                <Toggle
                  label="New models found on sync"
                  value={settings.notifications.newModels}
                  onChange={(v) => updateSettings({ notifications: { ...settings.notifications, newModels: v } })}
                />
              </div>
            </Card>
          )}

          {tab === "team" && (
            <Card title="Team" icon={<Users size={14} />}>
              <p className="text-xs text-text-muted">
                Model Forge is single-user in MVP. Multi-seat workspaces will arrive after the core loop is stable.
              </p>
            </Card>
          )}

          {tab === "billing-info" && (
            <Card title="Billing" icon={<CreditCard size={14} />}>
              <p className="text-xs text-text-muted">
                You pay OpenRouter directly for inference. Model Forge itself is free.
              </p>
              <div className="mt-3 rounded-xl border border-border-subtle bg-bg-base/40 p-4 text-xs text-text-secondary">
                <div className="font-medium text-text-primary">Payment method</div>
                <div className="text-text-muted">Managed in your OpenRouter dashboard.</div>
              </div>
            </Card>
          )}

          {tab === "privacy" && (
            <Card title="Privacy & data" icon={<Shield size={14} />}>
              <p className="text-xs text-text-muted">
                Your prompts, results, models, and notes live in your browser's local storage by default. Connect
                Supabase in <code>.env.local</code> to enable cross-device sync.
              </p>
              <div className="mt-3 flex gap-2">
                <button onClick={exportData} className="btn-secondary">
                  <FileDown size={14} /> Export data
                </button>
                <button onClick={() => fileRef.current?.click()} className="btn-secondary">
                  <FileUp size={14} /> Import data
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="application/json"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) importFile(f);
                    e.target.value = "";
                  }}
                />
              </div>
              <p className="mt-2 text-[11px] text-text-muted">
                Export downloads a versioned JSON backup. Import replaces your current data.
              </p>
            </Card>
          )}

          {tab === "danger" && (
            <Card title="Danger zone" icon={<AlertTriangle size={14} />}>
              <div className="rounded-xl border border-status-danger/30 bg-status-danger/10 p-4">
                <div className="text-sm font-medium text-status-danger">Reset all local data</div>
                <p className="mt-1 text-xs text-text-muted">
                  This clears every prompt, model state, and battle from your browser. Cannot be undone.
                </p>
                <button
                  onClick={() => {
                    if (confirm("Wipe all local data and restore seed?")) resetAll();
                  }}
                  className="btn-danger mt-3"
                >
                  <Trash2 size={14} /> Reset local data
                </button>
              </div>
            </Card>
          )}
        </section>

        <aside className="col-span-12 lg:col-span-3 space-y-4">
          <div className="panel p-5">
            <div className="mb-3 flex items-center gap-2">
              <IconBadge tone="violet"><KeyRound size={14} /></IconBadge>
              <span className="text-sm font-medium text-text-primary">Quick actions</span>
            </div>
            <div className="space-y-2">
              <button onClick={() => setTab("api")} className="btn-secondary w-full justify-start text-xs">
                Manage API keys
              </button>
              <button onClick={() => setTab("billing")} className="btn-secondary w-full justify-start text-xs">
                Adjust budget
              </button>
              <button onClick={() => setTab("notifications")} className="btn-secondary w-full justify-start text-xs">
                Notifications
              </button>
              <button onClick={exportData} className="btn-secondary w-full justify-start text-xs">
                Export your data
              </button>
            </div>
          </div>

          <div className="panel p-5">
            <div className="mb-3 text-sm font-medium text-text-primary">Workspace overview</div>
            <ul className="space-y-2 text-xs">
              <li className="flex items-center justify-between">
                <span className="text-text-muted">Models</span>
                <span className="text-text-primary">{models.length}</span>
              </li>
              <li className="flex items-center justify-between">
                <span className="text-text-muted">Prompts</span>
                <span className="text-text-primary">{prompts.length}</span>
              </li>
              <li className="flex items-center justify-between">
                <span className="text-text-muted">Battles</span>
                <span className="text-text-primary">{battles.length}</span>
              </li>
              <li className="flex items-center justify-between">
                <span className="text-text-muted">Storage used</span>
                <span className="text-text-primary">{storageKb} KB</span>
              </li>
              <li className="flex items-center justify-between">
                <span className="text-text-muted">First battle</span>
                <span className="text-text-primary">{firstBattleDate ? formatDate(firstBattleDate) : "—"}</span>
              </li>
              <li className="flex items-center justify-between">
                <span className="text-text-muted">Version</span>
                <span className="text-text-primary">v{APP_VERSION}</span>
              </li>
            </ul>
          </div>

          <div className="panel p-5">
            <div className="mb-3 text-sm font-medium text-text-primary">Shortcuts</div>
            <ul className="space-y-1.5 text-xs">
              <Shortcut k="⌘ K" label="Search" />
              <Shortcut k="N" label="New prompt" />
              <Shortcut k="B" label="New battle" />
              <Shortcut k="M" label="Models" />
              <Shortcut k="L" label="Leaderboard" />
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Card({
  title,
  icon,
  children
}: {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="panel p-5">
      <div className="mb-4 flex items-center gap-2 border-b border-border-subtle pb-3">
        {icon && <IconBadge tone="violet">{icon}</IconBadge>}
        <span className="text-sm font-medium text-text-primary">{title}</span>
      </div>
      {children}
    </div>
  );
}

function FieldGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-1 gap-3 md:grid-cols-2">{children}</div>;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1 block text-[11px] uppercase tracking-wider text-text-muted">{label}</label>
      {children}
    </div>
  );
}

function Toggle({
  label,
  value,
  defaultOn,
  onChange
}: {
  label: string;
  value?: boolean;
  defaultOn?: boolean;
  onChange?: (v: boolean) => void;
}) {
  const [internal, setInternal] = useState(defaultOn ?? false);
  const on = value ?? internal;
  return (
    <button
      onClick={() => {
        const next = !on;
        if (onChange) onChange(next);
        else setInternal(next);
      }}
      className="flex w-full items-center justify-between rounded-xl border border-border bg-bg-base/40 px-3 py-2.5 text-left text-sm hover:border-border-strong"
    >
      <span className="text-text-secondary">{label}</span>
      <span
        className={cn(
          "relative h-5 w-9 rounded-full transition",
          on ? "bg-brand-violet/70" : "bg-bg-hover"
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-4 w-4 rounded-full bg-white transition",
            on ? "left-[18px]" : "left-0.5"
          )}
        />
      </span>
    </button>
  );
}

function Shortcut({ k, label }: { k: string; label: string }) {
  return (
    <li className="flex items-center justify-between">
      <span className="text-text-muted">{label}</span>
      <kbd className="rounded border border-border bg-bg-base px-1.5 py-0.5 text-[10px] text-text-primary">{k}</kbd>
    </li>
  );
}
