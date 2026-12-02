import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import {
  Calculator,
  IndianRupee,
  Scale,
  Ship,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  RotateCcw,
  ShieldCheck
} from 'lucide-react';

const CRM_API_URL = import.meta.env.VITE_CRM_API_URL || 'https://hiracrm.in/api';

interface ShippingConfig {
  productValue: {
    tier1Max: number;
    tier2Max: number;
    tier2Percent: number;
    tier3Max: number;
    tier3Percent: number;
    aboveTier3Percent: number | null;
  };
  weight: {
    tier1MaxKg: number;
    tier1RatePerKg: number;
    tier2MaxKg: number;
    tier2RatePerKg: number;
    aboveTier2RatePerKg: number;
  };
  cbm: {
    standardMin: number;
    standardMax: number;
    standardRatePerCbm: number;
    bulkMinExclusive: number;
    bulkRatePerCbm: number;
    belowMinRatePerCbm: number | null;
    between4And5RatePerCbm: number | null;
  };
}

const DEFAULT_CONFIG: ShippingConfig = {
  productValue: {
    tier1Max: 30000,
    tier2Max: 50000,
    tier2Percent: 20,
    tier3Max: 300000,
    tier3Percent: 15,
    aboveTier3Percent: null,
  },
  weight: {
    tier1MaxKg: 50,
    tier1RatePerKg: 125,
    tier2MaxKg: 100,
    tier2RatePerKg: 120,
    aboveTier2RatePerKg: 85,
  },
  cbm: {
    standardMin: 2,
    standardMax: 4,
    standardRatePerCbm: 23000,
    bulkMinExclusive: 5,
    bulkRatePerCbm: 22000,
    belowMinRatePerCbm: null,
    between4And5RatePerCbm: null,
  },
};

const formatINR = (num: number) =>
  '₹' + Number(num || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });

const roundCurrency = (val: number) => Math.round((val + Number.EPSILON) * 100) / 100;

type MethodKey = 'product_value' | 'weight' | 'cbm';

const METHOD_NAMES: Record<MethodKey, string> = {
  product_value: 'Product Value Shipping',
  weight: 'Weight-Based Shipping',
  cbm: 'Sea Shipping (CBM)',
};

export const ShippingCalculator: React.FC = () => {
  const [config, setConfig] = useState<ShippingConfig>(DEFAULT_CONFIG);
  const [productValue, setProductValue] = useState<string>('');
  const [weightKg, setWeightKg] = useState<string>('');
  const [cbm, setCbm] = useState<string>('');
  const [manualMethod, setManualMethod] = useState<MethodKey | null>(null);

  useEffect(() => {
    axios
      .get(`${CRM_API_URL}/shipping-calculator/public/config`)
      .then((res) => {
        if (res.data?.config) {
          setConfig({
            productValue: { ...DEFAULT_CONFIG.productValue, ...(res.data.config.productValue || {}) },
            weight: { ...DEFAULT_CONFIG.weight, ...(res.data.config.weight || {}) },
            cbm: { ...DEFAULT_CONFIG.cbm, ...(res.data.config.cbm || {}) },
          });
        }
      })
      .catch(() => {
        // Fallback to identical default rates if API unreachable
      });
  }, []);

  const calc = useMemo(() => {
    const pvCfg = config.productValue;
    const wCfg = config.weight;
    const cCfg = config.cbm;

    // 1. Product Value
    let pvCalc: { method: MethodKey; title: string; valid: boolean; amount: number; rateLabel: string; formula: string; reason: string | null };
    if (productValue.trim() === '') {
      pvCalc = { method: 'product_value', title: 'Product Value Calculation', valid: false, amount: 0, rateLabel: 'N/A', formula: 'Not calculated', reason: 'Enter product value (₹) to see estimate.' };
    } else {
      const val = Number(productValue);
      if (isNaN(val) || val <= 0) {
        pvCalc = { method: 'product_value', title: 'Product Value Calculation', valid: false, amount: 0, rateLabel: 'Invalid', formula: 'Not calculated', reason: 'Product value must be greater than ₹0.' };
      } else if (val <= pvCfg.tier1Max) {
        const amt = roundCurrency(val);
        pvCalc = { method: 'product_value', title: 'Product Value Calculation', valid: true, amount: amt, rateLabel: '100% (Same as entered)', formula: `${formatINR(val)} (Up to ${formatINR(pvCfg.tier1Max)}) = ${formatINR(amt)}`, reason: null };
      } else if (val <= pvCfg.tier2Max) {
        const amt = roundCurrency((val * pvCfg.tier2Percent) / 100);
        pvCalc = { method: 'product_value', title: 'Product Value Calculation', valid: true, amount: amt, rateLabel: `${pvCfg.tier2Percent}%`, formula: `${formatINR(val)} × ${pvCfg.tier2Percent}% = ${formatINR(amt)}`, reason: null };
      } else if (val <= pvCfg.tier3Max) {
        const amt = roundCurrency((val * pvCfg.tier3Percent) / 100);
        pvCalc = { method: 'product_value', title: 'Product Value Calculation', valid: true, amount: amt, rateLabel: `${pvCfg.tier3Percent}%`, formula: `${formatINR(val)} × ${pvCfg.tier3Percent}% = ${formatINR(amt)}`, reason: null };
      } else if (pvCfg.aboveTier3Percent !== null && pvCfg.aboveTier3Percent !== undefined) {
        const amt = roundCurrency((val * pvCfg.aboveTier3Percent) / 100);
        pvCalc = { method: 'product_value', title: 'Product Value Calculation', valid: true, amount: amt, rateLabel: `${pvCfg.aboveTier3Percent}%`, formula: `${formatINR(val)} × ${pvCfg.aboveTier3Percent}% = ${formatINR(amt)}`, reason: null };
      } else {
        pvCalc = { method: 'product_value', title: 'Product Value Calculation', valid: false, amount: 0, rateLabel: 'Custom Quote', formula: 'Not calculated', reason: `Values above ${formatINR(pvCfg.tier3Max)} require a custom quotation.` };
      }
    }

    // 2. Weight
    let wCalc: { method: MethodKey; title: string; valid: boolean; amount: number; rateLabel: string; formula: string; reason: string | null };
    if (weightKg.trim() === '') {
      wCalc = { method: 'weight', title: 'Weight-Based Shipping', valid: false, amount: 0, rateLabel: 'N/A', formula: 'Not calculated', reason: 'Enter total weight (KG) to see estimate.' };
    } else {
      const w = Number(weightKg);
      if (isNaN(w) || w <= 0) {
        wCalc = { method: 'weight', title: 'Weight-Based Shipping', valid: false, amount: 0, rateLabel: 'Invalid', formula: 'Not calculated', reason: 'Weight must be greater than 0 KG.' };
      } else {
        let rate = wCfg.aboveTier2RatePerKg;
        if (w <= wCfg.tier1MaxKg) rate = wCfg.tier1RatePerKg;
        else if (w <= wCfg.tier2MaxKg) rate = wCfg.tier2RatePerKg;
        const amt = roundCurrency(w * rate);
        wCalc = { method: 'weight', title: 'Weight-Based Shipping', valid: true, amount: amt, rateLabel: `${formatINR(rate)}/KG`, formula: `${w} KG × ${formatINR(rate)}/KG = ${formatINR(amt)}`, reason: null };
      }
    }

    // 3. CBM Sea Shipping
    let cCalc: { method: MethodKey; title: string; valid: boolean; amount: number; rateLabel: string; formula: string; reason: string | null };
    if (cbm.trim() === '') {
      cCalc = { method: 'cbm', title: 'Sea Shipping (CBM)', valid: false, amount: 0, rateLabel: 'N/A', formula: 'Not calculated', reason: 'Enter total volume (CBM) for Sea Shipping.' };
    } else {
      const c = Number(cbm);
      if (isNaN(c) || c <= 0) {
        cCalc = { method: 'cbm', title: 'Sea Shipping (CBM)', valid: false, amount: 0, rateLabel: 'Invalid', formula: 'Not calculated', reason: 'CBM must be greater than 0.' };
      } else if (c < cCfg.standardMin) {
        if (cCfg.belowMinRatePerCbm !== null && cCfg.belowMinRatePerCbm !== undefined) {
          const amt = roundCurrency(c * cCfg.belowMinRatePerCbm);
          cCalc = { method: 'cbm', title: 'Sea Shipping (CBM)', valid: true, amount: amt, rateLabel: `${formatINR(cCfg.belowMinRatePerCbm)}/CBM`, formula: `${c} CBM × ${formatINR(cCfg.belowMinRatePerCbm)}/CBM = ${formatINR(amt)}`, reason: null };
        } else {
          cCalc = { method: 'cbm', title: 'Sea Shipping (CBM)', valid: false, amount: 0, rateLabel: 'Undefined (< 2 CBM)', formula: 'Not calculated', reason: 'Standard sea shipping slabs apply for 2–4 CBM or above 5 CBM.' };
        }
      } else if (c >= cCfg.standardMin && c <= cCfg.standardMax) {
        const amt = roundCurrency(c * cCfg.standardRatePerCbm);
        cCalc = { method: 'cbm', title: 'Sea Shipping (CBM)', valid: true, amount: amt, rateLabel: `${formatINR(cCfg.standardRatePerCbm)}/CBM`, formula: `${c} CBM × ${formatINR(cCfg.standardRatePerCbm)}/CBM = ${formatINR(amt)}`, reason: null };
      } else if (c > cCfg.standardMax && c <= cCfg.bulkMinExclusive) {
        if (cCfg.between4And5RatePerCbm !== null && cCfg.between4And5RatePerCbm !== undefined) {
          const amt = roundCurrency(c * cCfg.between4And5RatePerCbm);
          cCalc = { method: 'cbm', title: 'Sea Shipping (CBM)', valid: true, amount: amt, rateLabel: `${formatINR(cCfg.between4And5RatePerCbm)}/CBM`, formula: `${c} CBM × ${formatINR(cCfg.between4And5RatePerCbm)}/CBM = ${formatINR(amt)}`, reason: null };
        } else {
          cCalc = { method: 'cbm', title: 'Sea Shipping (CBM)', valid: false, amount: 0, rateLabel: 'Undefined (4–5 CBM)', formula: 'Not calculated', reason: 'Volume between 4 and 5 CBM requires custom quotation.' };
        }
      } else {
        const amt = roundCurrency(c * cCfg.bulkRatePerCbm);
        cCalc = { method: 'cbm', title: 'Sea Shipping (CBM)', valid: true, amount: amt, rateLabel: `${formatINR(cCfg.bulkRatePerCbm)}/CBM`, formula: `${c} CBM × ${formatINR(cCfg.bulkRatePerCbm)}/CBM = ${formatINR(amt)}`, reason: null };
      }
    }

    const validOptions = [pvCalc, wCalc, cCalc].filter((o) => o.valid);
    let recommendedMethod: MethodKey | null = null;
    let recommendedAmount = 0;

    if (validOptions.length > 0) {
      const best = validOptions.reduce((prev, curr) => (curr.amount > prev.amount ? curr : prev), validOptions[0]);
      recommendedMethod = best.method;
      recommendedAmount = best.amount;
    }

    let selectedMethod: MethodKey | null = recommendedMethod;
    let finalAmount = recommendedAmount;
    let isManualOverride = false;

    if (manualMethod) {
      const matched = validOptions.find((o) => o.method === manualMethod);
      if (matched) {
        selectedMethod = matched.method;
        finalAmount = matched.amount;
        isManualOverride = recommendedMethod !== null && selectedMethod !== recommendedMethod;
      }
    }

    return {
      cards: [
        { ...pvCalc, icon: IndianRupee },
        { ...wCalc, icon: Scale },
        { ...cCalc, icon: Ship },
      ],
      recommendedMethod,
      recommendedAmount,
      selectedMethod,
      finalAmount,
      isManualOverride,
    };
  }, [productValue, weightKg, cbm, manualMethod, config]);

  return (
    <div className="bg-[#FAFAFA] min-h-screen py-12 sm:py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#EAEAEA] text-[11px] font-semibold uppercase tracking-widest text-[#0066FF] mb-3">
            <Calculator className="w-3.5 h-3.5" />
            Import Cost Estimator
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#111111] tracking-tight">
            Shipping & Cost Calculator
          </h1>
          <p className="text-sm sm:text-base text-[#666666] mt-2">
            Enter your product value, shipment weight, and CBM volume to instantly compare shipping estimates.
          </p>
        </div>

        {/* Section 1: Shipment Details */}
        <div className="bg-white border border-[#EAEAEA] rounded-2xl p-6 shadow-xs">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#111111]">
              1. Shipment Details
            </h2>
            <button
              type="button"
              onClick={() => {
                setProductValue('');
                setWeightKg('');
                setCbm('');
                setManualMethod(null);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#666666] hover:text-[#111111] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#333333] mb-1.5">
                Product Value (₹)
              </label>
              <input
                type="number"
                step="any"
                min="0"
                value={productValue}
                onChange={(e) => setProductValue(e.target.value)}
                placeholder="e.g. 80000"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDDDDD] text-sm font-mono text-[#111111] focus:outline-none focus:border-[#0066FF]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#333333] mb-1.5">
                Total Shipment Weight (KG)
              </label>
              <input
                type="number"
                step="any"
                min="0"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                placeholder="e.g. 75"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDDDDD] text-sm font-mono text-[#111111] focus:outline-none focus:border-[#0066FF]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#333333] mb-1.5">
                Total Volume (CBM)
              </label>
              <input
                type="number"
                step="any"
                min="0"
                value={cbm}
                onChange={(e) => setCbm(e.target.value)}
                placeholder="e.g. 3"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDDDDD] text-sm font-mono text-[#111111] focus:outline-none focus:border-[#0066FF]"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Three Independent Calculation Cards */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#111111]">
              2. Shipping Estimates
            </h2>
            <span className="text-xs text-[#666666]">Click a valid estimate to select</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {calc.cards.map((item) => {
              const Icon = item.icon;
              const isRec = item.valid && calc.recommendedMethod === item.method;
              const isSel = item.valid && calc.selectedMethod === item.method;

              return (
                <div
                  key={item.method}
                  onClick={() => {
                    if (item.valid) {
                      setManualMethod(item.method === calc.recommendedMethod ? null : item.method);
                    }
                  }}
                  className={`bg-white rounded-2xl p-5 border transition-all flex flex-col justify-between ${
                    !item.valid
                      ? 'border-[#EAEAEA] opacity-80'
                      : isSel
                        ? 'border-[#0066FF] ring-2 ring-[#0066FF]/15 shadow-sm cursor-pointer'
                        : 'border-[#EAEAEA] hover:border-[#BBBBBB] cursor-pointer'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-[#F5F5F5] flex items-center justify-center text-[#111111]">
                          <Icon className="w-4 h-4" />
                        </div>
                        <h3 className="text-sm font-bold text-[#111111]">{item.title}</h3>
                      </div>

                      {isRec && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#0066FF]/10 text-[#0066FF]">
                          Recommended
                        </span>
                      )}
                      {isSel && !isRec && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#111111] text-white">
                          Selected
                        </span>
                      )}
                    </div>

                    {item.valid ? (
                      <div className="space-y-2 mt-3">
                        <div className="flex justify-between text-xs text-[#666666]">
                          <span>Rate:</span>
                          <span className="font-semibold text-[#111111]">{item.rateLabel}</span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-[#F8F8F8] border border-[#EEEEEE] text-xs font-mono text-[#444444]">
                          {item.formula}
                        </div>
                        <div className="pt-2 flex items-baseline justify-between">
                          <span className="text-xs text-[#666666]">Estimate</span>
                          <span className={`text-2xl font-extrabold font-mono ${isRec ? 'text-[#0066FF]' : 'text-[#111111]'}`}>
                            {formatINR(item.amount)}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-3 p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <p className="text-xs text-amber-900 leading-relaxed">{item.reason}</p>
                      </div>
                    )}
                  </div>

                  {item.valid && (
                    <div className="mt-4 pt-3 border-t border-[#F0F0F0] flex items-center justify-between text-xs text-[#666666]">
                      <span>{isSel ? 'Selected estimate' : 'Click to select'}</span>
                      {isSel && <CheckCircle2 className="w-4 h-4 text-[#0066FF]" />}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Section 3: Final Estimate & CTA */}
        <div className="bg-[#111111] text-white rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/60 mb-1">
              <ShieldCheck className="w-4 h-4 text-[#0066FF]" />
              <span>
                {calc.isManualOverride ? 'Selected Shipping Estimate (Manual)' : 'Recommended Shipping Estimate'}
              </span>
            </div>
            <div className="text-3xl sm:text-4xl font-black font-mono">
              {formatINR(calc.finalAmount)}
              {calc.selectedMethod && (
                <span className="text-sm font-medium text-white/75 ml-2">
                  ({METHOD_NAMES[calc.selectedMethod]})
                </span>
              )}
            </div>
            {calc.isManualOverride && calc.recommendedMethod && (
              <p className="text-xs text-white/65 mt-1">
                System Recommended: {formatINR(calc.recommendedAmount)} ({METHOD_NAMES[calc.recommendedMethod]})
              </p>
            )}
          </div>

          <Link
            to="/quote"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-sm font-semibold transition-colors shrink-0"
          >
            <span>Request Official Quote</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ShippingCalculator;
