"use client";

import { useState } from "react";
import { 
  ShoppingBag, 
  Tag, 
  DollarSign, 
  ExternalLink,
  CheckCircle2,
  Loader2
} from "lucide-react";
import { cn } from "@/lib/utils";

const productOptions = [
  { id: "t-shirt", name: "Premium Unisex Tee", cost: 12.50, retail: 24.99 },
  { id: "hoodie", name: "Heavyweight Hoodie", cost: 22.00, retail: 44.99 },
  { id: "tote", name: "Cotton Canvas Tote", cost: 8.00, retail: 18.99 },
  { id: "mug", name: "Ceramic Mug 11oz", cost: 6.50, retail: 14.99 },
];

export default function PublishPanel() {
  const [selectedProduct, setSelectedProduct] = useState(productOptions[0]);
  const [retailPrice, setRetailPrice] = useState(selectedProduct.retail.toString());
  const [title, setTitle] = useState("Night Shift Pediatric ICU Nurse - Rainbow Watercolor T-Shirt");
  const [tags, setTags] = useState("nursing, icu nurse, pediatric nurse, night shift, gift for nurse");
  const [description, setDescription] = useState("Perfect for the dedicated night-shift pediatric ICU nurse. This high-quality apparel features a beautiful watercolor design that celebrates the compassion and strength required for your critical role.");
  
  const [publishing, setPublishing] = useState<string | null>(null); // 'etsy' | 'shopify' | null
  const [publishedTo, setPublishedTo] = useState<string[]>([]);

  const profit = parseFloat(retailPrice) - selectedProduct.cost;

  const handlePublish = (platform: string) => {
    setPublishing(platform);
    // Simulate API call
    setTimeout(() => {
      setPublishing(null);
      setPublishedTo([...publishedTo, platform]);
    }, 1500);
  };

  return (
    <div className="max-w-5xl mx-auto pb-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Publish Product</h1>
        <p className="text-slate-500 mt-2">Fine-tune your listing details and push to your stores.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Design Summary Card */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="aspect-square bg-slate-100 dark:bg-slate-950 p-6 flex items-center justify-center">
              <img 
                src="https://placehold.co/600x600/1e293b/white?text=Generated+Design" 
                alt="Selected Design" 
                className="w-full h-auto rounded shadow-lg border-2 border-white dark:border-slate-800"
              />
            </div>
            <div className="p-5 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-800">
              <h3 className="font-semibold text-slate-900 dark:text-white mb-1">Design Summary</h3>
              <p className="text-sm text-slate-500">Niche: Pediatric ICU Nurse</p>
              <p className="text-sm text-slate-500">Vibe: Watercolor</p>
            </div>
          </div>

          <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-xl p-5 border border-indigo-100 dark:border-indigo-900/30">
            <h3 className="text-indigo-900 dark:text-indigo-300 font-semibold mb-3 flex items-center text-sm uppercase tracking-wider">
              <DollarSign size={16} className="mr-1" />
              Profit Calculator
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600 dark:text-slate-400">Wholesale Cost (Printify)</span>
                <span className="font-medium text-slate-900 dark:text-white">${selectedProduct.cost.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-600 dark:text-slate-400">Retail Price</span>
                <span className="font-medium text-slate-900 dark:text-white">${parseFloat(retailPrice || "0").toFixed(2)}</span>
              </div>
              <div className="pt-3 border-t border-indigo-200 dark:border-indigo-800 flex justify-between">
                <span className="font-bold text-indigo-900 dark:text-indigo-300">Net Profit</span>
                <span className="font-bold text-green-600 dark:text-green-400 text-lg">${profit.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Listing Details Form */}
        <div className="lg:col-span-2 space-y-6">
          <section className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800">
            <h2 className="text-lg font-semibold mb-6 flex items-center">
              <Tag size={18} className="text-indigo-500 mr-2" />
              Listing Details
            </h2>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Select Product Type
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {productOptions.map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => {
                        setSelectedProduct(opt);
                        setRetailPrice(opt.retail.toString());
                      }}
                      className={cn(
                        "px-3 py-4 rounded-lg border text-center transition-all",
                        selectedProduct.id === opt.id
                          ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 ring-1 ring-indigo-500"
                          : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                      )}
                    >
                      <ShoppingBag size={20} className={cn("mx-auto mb-2", selectedProduct.id === opt.id ? "text-indigo-600" : "text-slate-400")} />
                      <p className="text-xs font-bold truncate">{opt.name}</p>
                      <p className="text-xs text-slate-500 mt-1">${opt.cost.toFixed(2)}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Product Title
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Retail Price ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={retailPrice}
                    onChange={(e) => setRetailPrice(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Tags (SEO)
                </label>
                <input
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="nursing, gift, pediatric, shift..."
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 h-32 resize-none"
                />
              </div>
            </div>
          </section>

          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={() => handlePublish('etsy')}
              disabled={publishing !== null || publishedTo.includes('etsy')}
              className={cn(
                "flex-1 py-3 px-4 rounded-lg font-bold flex items-center justify-center transition-all",
                publishedTo.includes('etsy')
                  ? "bg-green-100 text-green-700 border border-green-200 cursor-default"
                  : "bg-[#F1641E] hover:bg-[#D55214] text-white shadow-lg shadow-orange-500/20"
              )}
            >
              {publishing === 'etsy' ? (
                <Loader2 className="animate-spin mr-2" size={20} />
              ) : publishedTo.includes('etsy') ? (
                <CheckCircle2 className="mr-2" size={20} />
              ) : null}
              {publishedTo.includes('etsy') ? "Published to Etsy" : "Publish to Etsy"}
            </button>

            <button
              onClick={() => handlePublish('shopify')}
              disabled={publishing !== null || publishedTo.includes('shopify')}
              className={cn(
                "flex-1 py-3 px-4 rounded-lg font-bold flex items-center justify-center transition-all",
                publishedTo.includes('shopify')
                  ? "bg-green-100 text-green-700 border border-green-200 cursor-default"
                  : "bg-[#95BF47] hover:bg-[#82A93E] text-white shadow-lg shadow-green-500/20"
              )}
            >
              {publishing === 'shopify' ? (
                <Loader2 className="animate-spin mr-2" size={20} />
              ) : publishedTo.includes('shopify') ? (
                <CheckCircle2 className="mr-2" size={20} />
              ) : null}
              {publishedTo.includes('shopify') ? "Published to Shopify" : "Publish to Shopify"}
            </button>
          </div>

          {publishedTo.length > 0 && (
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-900/30 p-4 rounded-xl flex items-start">
              <CheckCircle2 className="text-green-600 dark:text-green-400 mr-3 mt-0.5" size={20} />
              <div>
                <p className="text-green-800 dark:text-green-300 font-semibold">Success!</p>
                <p className="text-green-700 dark:text-green-400 text-sm mt-0.5">
                  Your listing has been published. It may take a few minutes to appear on your store.
                </p>
                <div className="flex space-x-4 mt-3">
                  {publishedTo.includes('etsy') && (
                    <a href="#" className="text-green-800 dark:text-green-300 text-xs font-bold underline flex items-center hover:no-underline">
                      View on Etsy <ExternalLink size={12} className="ml-1" />
                    </a>
                  )}
                  {publishedTo.includes('shopify') && (
                    <a href="#" className="text-green-800 dark:text-green-300 text-xs font-bold underline flex items-center hover:no-underline">
                      View on Shopify <ExternalLink size={12} className="ml-1" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
