"use client";

import Link from "next/link";
import { useState } from "react";
import { 
  Sparkles, 
  Shirt, 
  ShoppingBag, 
  Coffee,
  Loader2,
  ChevronRight,
  Download,
  Image as ImageIcon
} from "lucide-react";
import { cn } from "@/lib/utils";

const niches = [
  "Night-shift Pediatric ICU Nurse",
  "Aviation Line Mechanic",
  "Marine Biologist",
  "Neonatal Pharmacist",
  "High-School Physics Teacher",
  "Data Center Infrastructure Engineer",
  "Public Defender",
];

const vibes = [
  { id: "watercolor", name: "Watercolor", description: "Soft, artistic, hand-painted feel" },
  { id: "retro-neon", name: "Retro 80s Neon", description: "Vibrant colors, synthwave aesthetic" },
  { id: "minimalist", name: "Minimalist Line Art", description: "Clean, simple, modern strokes" },
  { id: "vintage", name: "Vintage Etching", description: "Classic, detailed, timeless look" },
  { id: "comic", name: "Comic Book", description: "Bold lines, pop art style" },
];

const productTypes = [
  { id: "t-shirt", name: "T-Shirt", icon: Shirt },
  { id: "tote", name: "Tote Bag", icon: ShoppingBag },
  { id: "mug", name: "Mug", icon: Coffee },
];

export default function DesignStudio() {
  const [niche, setNiche] = useState(niches[0]);
  const [customNiche, setCustomNiche] = useState("");
  const [vibe, setVibe] = useState(vibes[0].id);
  const [slogan, setSlogan] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [activeProduct, setActiveProduct] = useState("t-shirt");

  const handleGenerate = async () => {
    setIsGenerating(true);
    // Simulate API call
    setTimeout(() => {
      setGeneratedImage("https://placehold.co/600x600/1e293b/white?text=Generated+Design");
      setIsGenerating(false);
    }, 2000);
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Design Studio</h1>
        <p className="text-slate-500 mt-2">Create hyper-niche apparel designs in seconds.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Controls */}
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800">
            <h2 className="text-lg font-semibold mb-4 flex items-center">
              <span className="bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-400 p-1.5 rounded-lg mr-2">
                <Sparkles size={18} />
              </span>
              Design Configuration
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Target Micro-Niche
                </label>
                <select 
                  value={niche}
                  onChange={(e) => setNiche(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {niches.map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                  <option value="custom">-- Custom Niche --</option>
                </select>
                {niche === "custom" && (
                  <input
                    type="text"
                    placeholder="Enter custom niche..."
                    value={customNiche}
                    onChange={(e) => setCustomNiche(e.target.value)}
                    className="mt-2 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Design Vibe
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {vibes.map((v) => (
                    <button
                      key={v.id}
                      onClick={() => setVibe(v.id)}
                      className={cn(
                        "text-left px-4 py-3 rounded-lg border transition-all",
                        vibe === v.id
                          ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 ring-1 ring-indigo-500"
                          : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                      )}
                    >
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">{v.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{v.description}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Slogan Text (Optional)
                </label>
                <textarea
                  placeholder="e.g. My patient is the only one I'm monitoring right now"
                  value={slogan}
                  onChange={(e) => setSlogan(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 h-20 resize-none"
                />
              </div>

              <button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold rounded-lg transition-colors flex items-center justify-center shadow-md shadow-indigo-500/20"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="animate-spin mr-2" size={20} />
                    Generating Magic...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2" size={20} />
                    Generate Design
                  </>
                )}
              </button>
            </div>
          </section>
        </div>

        {/* Right Column: Preview */}
        <div className="lg:col-span-7 space-y-6">
          <section className="bg-slate-100 dark:bg-slate-900/50 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 aspect-square lg:aspect-auto lg:h-full flex flex-col">
            <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-between">
              <h2 className="font-semibold text-slate-900 dark:text-white">Product Preview</h2>
              <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
                {productTypes.map((type) => (
                  <button
                    key={type.id}
                    onClick={() => setActiveProduct(type.id)}
                    className={cn(
                      "px-3 py-1.5 rounded-md text-sm font-medium transition-all flex items-center",
                      activeProduct === type.id
                        ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm"
                        : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300"
                    )}
                  >
                    <type.icon size={16} className="mr-1.5" />
                    {type.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 relative flex items-center justify-center p-8 bg-slate-200 dark:bg-slate-950/50">
              {isGenerating ? (
                <div className="flex flex-col items-center">
                  <div className="w-64 h-64 bg-slate-300 dark:bg-slate-800 animate-pulse rounded-lg flex items-center justify-center">
                    <ImageIcon className="text-slate-400 dark:text-slate-700" size={48} />
                  </div>
                  <p className="mt-4 text-slate-500 dark:text-slate-400 animate-pulse">Dreaming up your design...</p>
                </div>
              ) : generatedImage ? (
                <div className="relative group">
                  <img 
                    src={generatedImage} 
                    alt="Mockup Preview" 
                    className="w-full max-w-md h-auto shadow-2xl rounded-lg border-4 border-white dark:border-slate-800"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-3">
                    <button className="bg-white text-slate-900 p-2 rounded-full hover:bg-indigo-50">
                      <Download size={20} />
                    </button>
                    <button className="bg-white text-slate-900 p-2 rounded-full hover:bg-indigo-50">
                      <Sparkles size={20} />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center">
                  <div className="w-20 h-20 bg-slate-300 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                    <ImageIcon className="text-slate-400 dark:text-slate-700" size={32} />
                  </div>
                  <h3 className="text-lg font-medium text-slate-700 dark:text-slate-300">No Design Yet</h3>
                  <p className="text-slate-500 dark:text-slate-500 max-w-xs mx-auto mt-1">
                    Configure your niche and vibe, then click generate to see your preview here.
                  </p>
                </div>
              )}
            </div>

            {generatedImage && !isGenerating && (
              <div className="bg-white dark:bg-slate-900 p-6 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white capitalize">{activeProduct} Preview</p>
                  <p className="text-xs text-slate-500">Design ID: #NT-{Math.floor(Math.random() * 10000)}</p>
                </div>
                <Link 
                  href="/publish"
                  className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 transition-colors flex items-center shadow-lg shadow-indigo-500/20"
                >
                  Continue to Publish
                  <ChevronRight size={18} className="ml-1" />
                </Link>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
