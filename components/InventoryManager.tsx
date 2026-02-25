"use client";

import React, { useState, useMemo } from 'react';
import { Plus, Package, ClipboardCheck, ArrowUpRight } from 'lucide-react';

const InventoryManager = () => {
  const [inventory, setInventory] = useState([
    { id: 1, name: 'Thermal Paper 58mm', initial: 50, added: 10, sales: 15, stock_level: 45 },
    { id: 2, name: 'Product B', initial: 100, added: 0, sales: 20, stock_level: 80 },
  ]);

  const totals = useMemo(() => {
    return inventory.reduce(
      (acc, item) => {
        acc.current += item.stock_level;
        acc.sales += item.sales;
        return acc;
      },
      { current: 0, sales: 0 }
    );
  }, [inventory]);

  return (
    <div className="p-6 bg-[#0f0f0f] min-h-screen text-white">
      <div className="flex justify-between items-center mb-8 border-b border-orange-600/30 pb-6">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-tighter text-white">
            Inventory <span className="text-orange-500">Audit</span>
          </h1>
          <p className="text-xs font-bold text-orange-500/80 tracking-[0.2em] uppercase">
            Butuan City Partner Hub
          </p>
        </div>
        <button className="flex items-center gap-2 bg-orange-600 text-black font-black uppercase text-xs px-6 py-3 rounded-none hover:bg-orange-500 transition-all shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] active:translate-x-1 active:translate-y-1 active:shadow-none">
          <Plus size={16} strokeWidth={3} /> Add Inventory
        </button>
      </div>

      {/* Audit Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-[#1a1a1a] p-6 border-l-4 border-orange-600 shadow-xl">
          <div className="flex items-center gap-3 text-gray-400 mb-2">
            <Package size={18} />
            <span className="font-bold text-[10px] uppercase tracking-widest">Current Stock</span>
          </div>
          <p className="text-4xl font-black text-white">{totals.current}</p>
        </div>

        <div className="bg-[#1a1a1a] p-6 border-l-4 border-white shadow-xl">
          <div className="flex items-center gap-3 text-gray-400 mb-2">
            <ArrowUpRight size={18} />
            <span className="font-bold text-[10px] uppercase tracking-widest">Today's Sales</span>
          </div>
          <p className="text-4xl font-black text-orange-500">{totals.sales}</p>
        </div>

        <div className="bg-[#1a1a1a] p-6 border-l-4 border-orange-600 shadow-xl">
          <div className="flex items-center gap-3 text-gray-400 mb-2">
            <ClipboardCheck size={18} />
            <span className="font-bold text-[10px] uppercase tracking-widest">Audit Status</span>
          </div>
          <p className="text-4xl font-black text-white italic">OK</p>
        </div>
      </div>

      {/* Inventory Audit Table */}
      <div className="bg-[#1a1a1a] border border-white/10 overflow-hidden shadow-2xl">
        <div className="bg-orange-600 px-6 py-3">
          <h2 className="text-xs font-black text-black uppercase tracking-widest">Stock Movement Tracker</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-black/50 text-orange-500 uppercase text-[10px] font-black tracking-widest border-b border-white/10">
                <th className="px-6 py-5">Item Name</th>
                <th className="px-6 py-5 text-center">Initial</th>
                <th className="px-6 py-5 text-center">Added</th>
                <th className="px-6 py-5 text-center">Sales</th>
                <th className="px-6 py-5 text-center text-white">Remaining</th>
                <th className="px-6 py-5 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {inventory.map((item) => (
                <tr key={item.id} className="hover:bg-orange-600/5 transition-colors">
                  <td className="px-6 py-4 font-bold text-gray-200">{item.name}</td>
                  <td className="px-6 py-4 text-center text-gray-500">{item.initial}</td>
                  <td className="px-6 py-4 text-center font-bold text-orange-500">+{item.added}</td>
                  <td className="px-6 py-4 text-center font-bold text-white">-{item.sales}</td>
                  <td className="px-6 py-4 text-center font-black text-orange-500 text-xl">{item.stock_level}</td>
                  <td className="px-6 py-4 text-center">
                    <span className="px-3 py-1 border border-orange-600 text-orange-600 text-[10px] font-black uppercase tracking-widest">
                      Verified
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default InventoryManager;