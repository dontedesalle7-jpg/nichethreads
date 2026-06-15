"use client";

import { useState } from "react";
import { 
  Search, 
  Filter, 
  ArrowUpDown, 
  MoreHorizontal,
  Package,
  Truck,
  CheckCircle,
  Clock
} from "lucide-react";
import { cn } from "@/lib/utils";

const orders = [
  { 
    id: "ORD-7291", 
    customer: "Sarah Jenkins", 
    product: "Premium Unisex Tee", 
    niche: "Pediatric ICU Nurse",
    status: "Delivered", 
    wholesale: 12.50, 
    retail: 29.99, 
    profit: 17.49,
    date: "2024-05-20"
  },
  { 
    id: "ORD-7292", 
    customer: "Michael Chen", 
    product: "Heavyweight Hoodie", 
    niche: "Aviation Line Mechanic",
    status: "Shipped", 
    wholesale: 22.00, 
    retail: 49.99, 
    profit: 27.99,
    date: "2024-05-21"
  },
  { 
    id: "ORD-7293", 
    customer: "Elena Rodriguez", 
    product: "Ceramic Mug 11oz", 
    niche: "Marine Biologist",
    status: "Fulfilled", 
    wholesale: 6.50, 
    retail: 19.99, 
    profit: 13.49,
    date: "2024-05-22"
  },
  { 
    id: "ORD-7294", 
    customer: "David Smith", 
    product: "Premium Unisex Tee", 
    niche: "Neonatal Pharmacist",
    status: "Pending", 
    wholesale: 12.50, 
    retail: 29.99, 
    profit: 17.49,
    date: "2024-05-22"
  },
  { 
    id: "ORD-7295", 
    customer: "Jessica Taylor", 
    product: "Cotton Canvas Tote", 
    niche: "High-School Physics Teacher",
    status: "Pending", 
    wholesale: 8.00, 
    retail: 24.99, 
    profit: 16.99,
    date: "2024-05-23"
  },
];

const statusStyles = {
  Pending: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800",
  Fulfilled: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800",
  Shipped: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 border-purple-200 dark:border-purple-800",
  Delivered: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800",
};

const statusIcons = {
  Pending: Clock,
  Fulfilled: Package,
  Shipped: Truck,
  Delivered: CheckCircle,
};

export default function OrderDashboard() {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredOrders = orders.filter(order => 
    order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.niche.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalProfit = filteredOrders.reduce((sum, order) => sum + order.profit, 0);

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Orders</h1>
          <p className="text-slate-500 mt-2">Track and manage your automated fulfillment.</p>
        </div>
        <div className="flex bg-white dark:bg-slate-900 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800">
          <div className="pr-6 border-r border-slate-200 dark:border-slate-800 text-center sm:text-left">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Total Orders</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{filteredOrders.length}</p>
          </div>
          <div className="pl-6 text-center sm:text-left">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Total Profit</p>
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">${totalProfit.toFixed(2)}</p>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search orders, customers, or niches..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div className="flex gap-2">
            <button className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-medium flex items-center hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
              <Filter size={16} className="mr-2" />
              Filter
            </button>
            <button className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-medium flex items-center hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
              <ArrowUpDown size={16} className="mr-2" />
              Sort
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Order ID</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Customer</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Product & Niche</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Profit</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {filteredOrders.map((order) => {
                const StatusIcon = statusIcons[order.status as keyof typeof statusIcons];
                return (
                  <tr key={order.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors group">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">{order.id}</span>
                      <p className="text-[10px] text-slate-400 mt-0.5">{order.date}</p>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <p className="text-sm font-medium text-slate-900 dark:text-white">{order.customer}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-slate-900 dark:text-white">{order.product}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{order.niche}</p>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={cn(
                        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
                        statusStyles[order.status as keyof typeof statusStyles]
                      )}>
                        <StatusIcon size={12} className="mr-1.5" />
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <p className="text-sm font-bold text-slate-900 dark:text-white">${order.profit.toFixed(2)}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">${order.retail.toFixed(2)} retail</p>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <button className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all">
                        <MoreHorizontal size={20} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <p className="text-sm text-slate-500">
            Showing <span className="font-medium">{filteredOrders.length}</span> results
          </p>
          <div className="flex gap-2">
            <button className="px-3 py-1 border border-slate-200 dark:border-slate-700 rounded text-sm disabled:opacity-50" disabled>Previous</button>
            <button className="px-3 py-1 border border-slate-200 dark:border-slate-700 rounded text-sm disabled:opacity-50" disabled>Next</button>
          </div>
        </div>
      </div>
    </div>
  );
}
