"use client"; // <--- 加上這一行就解決了！
import React, { useState } from 'react';

const Card = ({ title, children }: { title: string, children: React.ReactNode }) => (
  <div className="bg-white p-6 rounded-lg shadow-md mb-8 border border-gray-200">
    <h2 className="text-xl font-bold mb-4 text-blue-800 border-b pb-2">{title}</h2>
    <div className="grid grid-cols-1 gap-4">{children}</div>
  </div>
);

const InputRow = ({ label, value, unit, onChange, placeholder }: any) => (
  <div className="flex items-center justify-between border-b py-2">
    <span className="text-gray-700 font-medium">{label}</span>
    <div className="flex items-center">
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="text-right outline-none bg-gray-50 focus:bg-white px-2 py-1 rounded border border-transparent focus:border-blue-300 transition"
        placeholder={placeholder}
      />
      <span className="ml-2 w-8 text-gray-500">{unit}</span>
    </div>
  </div>
);

export default function App() {
  const [ls, setLs] = useState({ pv: '', n: '', r: '', fv: '' });
  const [reg, setReg] = useState({ p: '', n: '', r: '', fv: '' });

  // 單筆投入計算 (簡化版邏輯：偵測到三個有值即計算第四個)
  const calculateLumpSum = (newData: typeof ls) => {
    const { pv, n, r, fv } = newData;
    const vals = [pv, n, r, fv].filter(v => v !== '');
    
    if (vals.length === 3) {
      const P = parseFloat(pv);
      const N = parseFloat(n);
      const R = parseFloat(r) / 100;
      const F = parseFloat(fv);

      if (!fv) newData.fv = (P * Math.pow(1 + R, N)).toFixed(0);
      else if (!pv) newData.pv = (F / Math.pow(1 + R, N)).toFixed(0);
      else if (!n) newData.n = (Math.log(F / P) / Math.log(1 + R)).toFixed(1);
    }
    setLs(newData);
  };

  return (
    <div className="max-w-md mx-auto p-4 bg-gray-100 min-h-screen">
      <h1 className="text-2xl font-bold text-center mb-6">投資試算工具</h1>
      
      <Card title="單筆投入">
        <InputRow label="期初投資金額" value={ls.pv} unit="元" onChange={(v:any) => calculateLumpSum({...ls, pv: v})} />
        <InputRow label="投資期間" value={ls.n} unit="年" onChange={(v:any) => calculateLumpSum({...ls, n: v})} />
        <InputRow label="預期報酬率" value={ls.r} unit="%" onChange={(v:any) => calculateLumpSum({...ls, r: v})} />
        <InputRow label="期末總資產" value={ls.fv} unit="元" onChange={(v:any) => calculateLumpSum({...ls, fv: v})} />
      </Card>

      <Card title="定期定額">
        {/* 定期定額的公式較複雜（涉及年金求根），通常建議計算 FV 為主 */}
        <InputRow label="每月投資金額" value={reg.p} unit="元" onChange={(v:any) => setReg({...reg, p: v})} />
        <InputRow label="投資期間" value={reg.n} unit="年" onChange={(v:any) => setReg({...reg, n: v})} />
        <InputRow label="預期報酬率" value={reg.r} unit="%" onChange={(v:any) => setReg({...reg, r: v})} />
        <div className="mt-4 p-4 bg-blue-50 rounded text-center">
            <button 
                onClick={() => {
                    const P = parseFloat(reg.p);
                    const N = parseFloat(reg.n) * 12;
                    const R = (parseFloat(reg.r) / 100) / 12;
                    const fv = P * ((Math.pow(1 + R, N) - 1) / R) * (1 + R);
                    setReg({...reg, fv: fv.toFixed(0)});
                }}
                className="bg-blue-600 text-white px-6 py-2 rounded-full font-bold">計算期末總資產</button>
            <div className="mt-2 text-xl font-bold text-blue-900">{reg.fv} 元</div>
        </div>
      </Card>
    </div>
  );
}