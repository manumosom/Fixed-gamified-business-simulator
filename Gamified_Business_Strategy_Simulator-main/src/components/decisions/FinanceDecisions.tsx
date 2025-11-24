import { useState, useEffect } from 'react';

interface FinanceDecisionsProps {
  businessId: string;
  onUpdate: (data: Record<string, unknown>) => void;
}

export function FinanceDecisions({ onUpdate }: FinanceDecisionsProps) {
  const [loanAmount, setLoanAmount] = useState(0);
  const [profitMargin, setProfitMargin] = useState(20);
  const [investmentLevel, setInvestmentLevel] = useState(50);

  useEffect(() => {
    onUpdate({
      loanAmount,
      profitMargin,
      investmentLevel,
    });
  }, [loanAmount, profitMargin, investmentLevel, onUpdate]);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Loan Management</h3>
        <div className="space-y-2">
          <label className="block text-sm text-gray-700">
            Loan Amount: ${loanAmount.toLocaleString()} {loanAmount > 0 && '(5% interest)'}
          </label>
          <input
            type="range"
            min="0"
            max="100000"
            step="5000"
            value={loanAmount}
            onChange={(e) => setLoanAmount(Number(e.target.value))}
            className="w-full h-2 bg-green-200 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-xs text-gray-500">
            <span>No loan</span>
            <span>$100,000</span>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Target Profit Margin</h3>
        <div className="space-y-2">
          <label className="block text-sm text-gray-700">
            Profit Margin: {profitMargin}%
          </label>
          <input
            type="range"
            min="5"
            max="50"
            step="5"
            value={profitMargin}
            onChange={(e) => setProfitMargin(Number(e.target.value))}
            className="w-full h-2 bg-green-200 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-xs text-gray-500">
            <span>5%</span>
            <span>50%</span>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Growth Investment</h3>
        <div className="space-y-2">
          <label className="block text-sm text-gray-700">
            Investment Level: {investmentLevel}%
          </label>
          <input
            type="range"
            min="0"
            max="100"
            step="10"
            value={investmentLevel}
            onChange={(e) => setInvestmentLevel(Number(e.target.value))}
            className="w-full h-2 bg-green-200 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-xs text-gray-500">
            <span>Conservative</span>
            <span>Aggressive</span>
          </div>
          <p className="text-xs text-gray-600">
            Higher investment = more growth potential but higher costs
          </p>
        </div>
      </div>
    </div>
  );
}
