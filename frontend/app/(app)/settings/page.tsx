"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

interface Preferences {
  user_id: string;
  email_digest: boolean;
  digest_time: string;
}

export default function SettingsPage() {
  const [prefs,   setPrefs]   = useState<Preferences | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving,  setSaving]  = useState(false);
  const [saved,   setSaved]   = useState(false);
  const [error,   setError]   = useState<string | null>(null);

  useEffect(() => {
    api.get<Preferences>("/api/preferences")
      .then(setPrefs)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleToggle() {
    if (!prefs) return;
    setSaving(true);
    setSaved(false);
    try {
      const updated = await api.put<Preferences>("/api/preferences", {
        email_digest: !prefs.email_digest,
      });
      setPrefs(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="text-sm text-dim">Loading…</p>;
  if (error)   return <p className="text-sm text-err-tx">{error}</p>;
  if (!prefs)  return null;

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="font-display text-[clamp(1.8rem,4vw,2.6rem)] font-semibold text-ink">
        Settings
      </h1>

      <div className="mt-8 rounded-xl border border-wire bg-surface p-6">
        <h2 className="text-sm font-medium text-ink">Email notifications</h2>

        <div className="mt-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-ink">Daily digest</p>
            <p className="mt-0.5 text-xs font-light text-dim">
              Receive a daily email with tasks due today and tomorrow. Sent at 07:00 UTC.
            </p>
          </div>

          {/* Toggle — OFF: wire track, dim thumb · ON: gold track, white thumb */}
          <button
            role="switch"
            aria-checked={prefs.email_digest}
            onClick={handleToggle}
            disabled={saving}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent
              transition-colors duration-200 focus:outline-none disabled:opacity-50
              ${prefs.email_digest ? "bg-gold" : "bg-wire"}`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow
                transform transition-transform duration-200
                ${prefs.email_digest ? "translate-x-5" : "translate-x-0"}`}
            />
          </button>
        </div>

        {saved && (
          <p className="mt-4 text-sm text-green-600">Preferences saved.</p>
        )}
      </div>
    </div>
  );
}
