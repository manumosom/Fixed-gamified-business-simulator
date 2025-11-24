import { useState, useEffect } from 'react';

interface HRDecisionsProps {
  businessId: string;
  onUpdate: (data: Record<string, unknown>) => void;
}

export function HRDecisions({ onUpdate }: HRDecisionsProps) {
  const [hiring, setHiring] = useState(0);
  const [salaryIncrease, setSalaryIncrease] = useState(0);
  const [trainingBudget, setTrainingBudget] = useState(5000);

  useEffect(() => {
    onUpdate({
      hiring,
      salaryIncrease,
      trainingBudget,
    });
  }, [hiring, salaryIncrease, trainingBudget, onUpdate]);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Hiring</h3>
        <div className="space-y-2">
          <label className="block text-sm text-gray-700">
            New Employees: {hiring} {hiring > 0 && `($${(hiring * 50000).toLocaleString()} cost)`}
          </label>
          <input
            type="range"
            min="0"
            max="20"
            step="1"
            value={hiring}
            onChange={(e) => setHiring(Number(e.target.value))}
            className="w-full h-2 bg-orange-200 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-xs text-gray-500">
            <span>No hiring</span>
            <span>20 employees</span>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Salary Adjustments</h3>
        <div className="space-y-2">
          <label className="block text-sm text-gray-700">
            Salary Increase: {salaryIncrease}%
          </label>
          <input
            type="range"
            min="0"
            max="20"
            step="2"
            value={salaryIncrease}
            onChange={(e) => setSalaryIncrease(Number(e.target.value))}
            className="w-full h-2 bg-orange-200 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-xs text-gray-500">
            <span>No increase</span>
            <span>20%</span>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Training & Development</h3>
        <div className="space-y-2">
          <label className="block text-sm text-gray-700">
            Training Budget: ${trainingBudget.toLocaleString()}
          </label>
          <input
            type="range"
            min="0"
            max="30000"
            step="1000"
            value={trainingBudget}
            onChange={(e) => setTrainingBudget(Number(e.target.value))}
            className="w-full h-2 bg-orange-200 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-xs text-gray-500">
            <span>$0</span>
            <span>$30,000</span>
          </div>
        </div>
      </div>
    </div>
  );
}
