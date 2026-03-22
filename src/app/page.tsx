"use client";
import { useState } from "react";

export default function Home() {
  const [form, setForm] = useState({ productType: "", trialLength: "14", activationMilestone: "", upsellMoments: "", upgradePath: "" });
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const generate = async () => {
    if (!form.productType) { setError("Product type is required."); return; }
    setLoading(true); setError(""); setResult("");
    try {
      const res = await fetch("/api/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Error"); return; }
      setResult(data.result);
    } catch { setError("Failed to generate."); } finally { setLoading(false); }
  };

  const copy = async () => { await navigator.clipboard.writeText(result); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-orange-950 to-slate-900 text-white">
      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-400 to-amber-400 bg-clip-text text-transparent mb-3">Trial Conversion Email Generator</h1>
          <p className="text-slate-400">Convert free trial users to paid customers with strategic email sequences.</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-slate-900/60 border border-slate-700/50 rounded-2xl p-6 space-y-5">
            <div>
              <label className="block text-sm text-slate-300 mb-1">Product Type *</label>
              <input name="productType" value={form.productType} onChange={handleChange} placeholder="e.g., Cloud storage platform, Design tool"
                className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:border-orange-500 focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm text-slate-300 mb-1">Trial Length</label>
              <select name="trialLength" value={form.trialLength} onChange={handleChange}
                className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-2.5 text-white focus:border-orange-500 focus:outline-none">
                <option value="7">7 days</option>
                <option value="14">14 days</option>
                <option value="30">30 days</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-slate-300 mb-1">Key Activation Milestone</label>
              <input name="activationMilestone" value={form.activationMilestone} onChange={handleChange}
                placeholder="e.g., First project created, First team member invited"
                className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:border-orange-500 focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm text-slate-300 mb-1">Upsell Moments</label>
              <input name="upsellMoments" value={form.upsellMoments} onChange={handleChange}
                placeholder="e.g., When storage limit reached, When team grows to 5+"
                className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:border-orange-500 focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm text-slate-300 mb-1">Upgrade Plan Path</label>
              <input name="upgradePath" value={form.upgradePath} onChange={handleChange}
                placeholder="e.g., Free → Pro ($29/mo) → Team ($99/mo)"
                className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:border-orange-500 focus:outline-none" />
            </div>
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <button onClick={generate} disabled={loading}
              className="w-full bg-orange-600 hover:bg-orange-500 disabled:bg-orange-900 text-white font-semibold py-3 rounded-xl transition-colors">
              {loading ? "Generating Emails..." : "Generate Trial Conversion Sequence"}
            </button>
          </div>
          <div className="bg-slate-900/60 border border-slate-700/50 rounded-2xl p-6 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-orange-300">Email Sequence</h2>
              {result && <button onClick={copy} className="text-sm text-orange-400 hover:text-orange-300 border border-orange-500/40 px-3 py-1 rounded-lg">{copied ? "✓ Copied" : "Copy"}</button>}
            </div>
            <div className="flex-1 bg-slate-800/50 rounded-xl p-5 overflow-y-auto max-h-[600px]">
              {result ? <pre className="whitespace-pre-wrap text-slate-200 text-sm leading-relaxed">{result}</pre> : (
                <div className="flex items-center justify-center h-full text-slate-500"><p>Email sequence will appear here...</p></div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
