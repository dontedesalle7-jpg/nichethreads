"use client";

import { useState } from "react";
import { 
  Save, 
  Key, 
  ExternalLink, 
  CheckCircle2, 
  AlertCircle,
  Eye,
  EyeOff,
  ShieldCheck,
  Server
} from "lucide-react";
import { cn } from "@/lib/utils";

const apiFields = [
  { id: "etsy", name: "Etsy API Key", description: "Required for publishing to your Etsy shop.", link: "https://www.etsy.com/developers" },
  { id: "shopify", name: "Shopify Access Token", description: "Required for publishing to your Shopify store.", link: "https://help.shopify.com/en/manual/apps/custom-apps" },
  { id: "printify", name: "Printify API Token", description: "Required for order fulfillment and product creation.", link: "https://printify.com/app/account/api" },
  { id: "leonardo", name: "Leonardo.ai API Key", description: "Used for AI image generation.", link: "https://leonardo.ai/api" },
  { id: "removebg", name: "Remove.bg API Key", description: "Used for background removal of generated designs.", link: "https://www.remove.bg/api" },
];

export default function SettingsPage() {
  const [keys, setKeys] = useState<Record<string, string>>({
    etsy: "pk_live_************************",
    shopify: "shpat_************************",
    printify: "pt_************************",
    leonardo: "leo_************************",
    removebg: "rb_************************",
  });

  const [showKey, setShowKey] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }, 1000);
  };

  const toggleVisibility = (id: string) => {
    setShowKey(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="max-w-4xl mx-auto pb-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Settings</h1>
        <p className="text-slate-500 mt-2">Manage your API integrations and account preferences.</p>
      </div>

      <div className="space-y-6">
        <section className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h2 className="text-lg font-semibold flex items-center">
              <Key size={18} className="text-indigo-500 mr-2" />
              API Integrations
            </h2>
            <div className="flex items-center text-xs font-medium text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-2.5 py-1 rounded-full border border-green-100 dark:border-green-800">
              <ShieldCheck size={14} className="mr-1" />
              Securely Encrypted
            </div>
          </div>

          <div className="p-6 space-y-8">
            {apiFields.map((field) => (
              <div key={field.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">
                    {field.name}
                  </label>
                  <a 
                    href={field.link} 
                    target="_blank" 
                    rel="noreferrer"
                    className="text-xs text-indigo-600 hover:text-indigo-500 flex items-center font-medium"
                  >
                    Get Key <ExternalLink size={12} className="ml-1" />
                  </a>
                </div>
                <p className="text-xs text-slate-500 mb-2">{field.description}</p>
                <div className="relative">
                  <input
                    type={showKey[field.id] ? "text" : "password"}
                    value={keys[field.id]}
                    onChange={(e) => setKeys(prev => ({ ...prev, [field.id]: e.target.value }))}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 pl-4 pr-12 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                  />
                  <button
                    onClick={() => toggleVisibility(field.id)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {showKey[field.id] ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="p-6 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Last updated: {new Date().toLocaleDateString()}
            </p>
            <button
              onClick={handleSave}
              disabled={saving}
              className={cn(
                "px-8 py-2.5 rounded-lg font-bold transition-all flex items-center shadow-lg",
                saved 
                  ? "bg-green-600 text-white shadow-green-500/20" 
                  : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-500/20"
              )}
            >
              {saving ? (
                <>
                  <Server className="animate-spin mr-2" size={18} />
                  Saving...
                </>
              ) : saved ? (
                <>
                  <CheckCircle2 className="mr-2" size={18} />
                  Saved!
                </>
              ) : (
                <>
                  <Save className="mr-2" size={18} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </section>

        <section className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
          <h2 className="text-lg font-semibold mb-4 text-red-600 dark:text-red-400 flex items-center">
            <AlertCircle size={18} className="mr-2" />
            Danger Zone
          </h2>
          <p className="text-sm text-slate-500 mb-6">
            Actions here are irreversible. Please proceed with caution.
          </p>
          <div className="flex gap-4">
            <button className="px-4 py-2 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 rounded-lg text-sm font-medium hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors">
              Reset All API Keys
            </button>
            <button className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition-colors">
              Delete Account
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
