"use client";

import React, { useState } from 'react';

// 格式化數字為千分位
const formatNum = (num: string | number) => {
  if (!num || isNaN(Number(num))) return "";
  const val = Number(num);
  if (val > 1000) return val.toLocaleString('en-US');
  return val.toString();
};

const Card = ({ title, children, onCalculate }: { title: string, children: React.ReactNode, onCalculate: () => void }) => (
  <div className="bg-white p-6 rounded-lg shadow-md mb-8 border border-gray-200 text-black">
    <h2 className="text-xl font-bold mb-4 text-blue-800 border-b pb-2">{title}</h2>
    <div className="grid grid-cols-1 gap-4">{children}</div>
    <button 
      onClick={onCalculate}
      className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition duration-200 shadow-sm"
    >
      計算
    </button>
  </div>
);

const InputRow = ({ label, value, unit, onChange }: any) => (
  <div className="flex items-center justify-between border-b py-3 border-gray-100">
    <span className="text-black font-semibold">{label}</span>
    <div className="flex flex-col items-end">
      <div className="flex items-center">
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="text-right outline-none bg-gray-50 focus:bg-white px-2 py-1 rounded border border-gray-300 text-black w-32 focus:border-blue-500"
          placeholder="輸入數字"
        />
        <span className="ml-2 w-8 text-black font-medium">{unit}</span>
      </div>
      {value && <span className="text-xs text-blue-500 mt-1">{formatNum(value)} {unit}</span>}
    </div>
  </div>
);

export default function InvestmentCalculator() {
  const [ls, setLs] = useState({ pv: '', n: '', r: '', fv: '' });
  const [reg, setReg] = useState({ p: '', n: '', r: '', fv: '' });

  // 單筆投入計算
  const handleLumpSumCalc = () => {
    const { pv, n, r, fv } = ls;
    const P = parseFloat(pv);
    const N = parseFloat(n);
    const R = parseFloat(r) / 100;
    const F = parseFloat(fv);

    let nextState = { ...ls };

    if (!fv && pv && n && r) {
      nextState.fv = Math.round(P * Math.pow(1 + R, N)).toString();
    } else if (!pv && fv && n && r) {
      nextState.pv = Math.round(F / Math.pow(1 + R, N)).toString();
    } else if (!n && fv && pv && r) {
      nextState.n = (Math.log(F / P) / Math.log(1 + R)).toFixed(1);
    } else if (!r && fv && pv && n) {
      nextState.r = ((Math.pow(F / P, 1 / N) - 1) * 100).toFixed(2);
    } else {
      alert("請填入三個欄位以計算第四個");
      return;
    }
    setLs(nextState);
  };

  // 定期定額計算 (期初投入型)
  const handleRegularCalc = () => {
    const p_val = parseFloat(reg.p);
    const n_val = parseFloat(reg.n);
    const r_val = parseFloat(reg.r) / 100;
    const fv_val = parseFloat(reg.fv);

    let nextState = { ...reg };

    // 1. 計算期末總資產 (FV)
    if (!reg.fv && reg.p && reg.n && reg.r) {
      const R = r_val / 12;
      const N = n_val * 12;
      const fv = p_val * ((Math.pow(1 + R, N) - 1) / R) * (1 + R);
      nextState.fv = Math.round(fv).toString();
    } 
    // 2. 反推每月投入金額 (P)
    else if (!reg.p && reg.fv && reg.n && reg.r) {
      const R = r_val / 12;
      const N = n_val * 12;
      const p = fv_val / (((Math.pow(1 + R, N) - 1) / R) * (1 + R));
      nextState.p = Math.round(p).toString();
    }
    // 3. 反推投資期間 (N) - 使用對數計算
    else if (!reg.n && reg.fv && reg.p && reg.r) {
      const R = r_val / 12;
      const p_with_r = p_val * (1 + R);
      const n_months = Math.log((fv_val * R / p_with_r) + 1) / Math.log(1 + R);
      nextState.n = (n_months / 12).toFixed(1);
    }
    // 4. 反推報酬率 (R) - 使用二分搜尋法 (逼近法)
    else if (!reg.r && reg.fv && reg.p && reg.n) {
      const N = n_val * 12;
      let low = 0;
      let high = 2.0; // 假設最高年報酬率 200%
      for (let i = 0; i < 40; i++) { // 進行 40 次迭代以求精確
        let mid = (low + high) / 2;
        let R_mid = mid / 12;
        let fv_mid = p_val * ((Math.pow(1 + R_mid, N) - 1) / R_mid) * (1 + R_mid);
        if (fv_mid < fv_val) low = mid;
        else high = mid;
      }
      nextState.r = (low * 100).toFixed(2);
    } else {
      alert("請填寫三個欄位來計算第四個。");
      return;
    }
    setReg(nextState);
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-gray-50 min-h-screen font-sans">
      <h1 className="text-2xl font-bold text-center mb-8 text-black tracking-wide">投資試算工具</h1>
      
      <Card title="單筆投入" onCalculate={handleLumpSumCalc}>
        <InputRow label="期初投資金額" value={ls.pv} unit="元" onChange={(v:any) => setLs({...ls, pv: v})} />
        <InputRow label="投資期間" value={ls.n} unit="年" onChange={(v:any) => setLs({...ls, n: v})} />
        <InputRow label="預期報酬率" value={ls.r} unit="%" onChange={(v:any) => setLs({...ls, r: v})} />
        <InputRow label="期末總資產" value={ls.fv} unit="元" onChange={(v:any) => setLs({...ls, fv: v})} />
      </Card>

      <Card title="定期定額" onCalculate={handleRegularCalc}>
        <InputRow label="每月投資金額" value={reg.p} unit="元" onChange={(v:any) => setReg({...reg, p: v})} />
        <InputRow label="投資期間" value={reg.n} unit="年" onChange={(v:any) => setReg({...reg, n: v})} />
        <InputRow label="預期報酬率" value={reg.r} unit="%" onChange={(v:any) => setReg({...reg, r: v})} />
        <InputRow label="期末總資產" value={reg.fv} unit="元" onChange={(v:any) => setReg({...reg, fv: v})} />
      </Card>

      <div className="text-center space-y-2 mt-4 text-gray-400">
        <p className="text-xs italic">* 計算結果已四捨五入</p>
        <p className="text-xs italic">* 定期定額假設為「期初投入」模式</p>
      </div>
    </div>
  );
}