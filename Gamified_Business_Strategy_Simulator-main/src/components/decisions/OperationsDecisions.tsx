import { useState, useEffect } from 'react';

interface OperationsDecisionsProps {
  businessId: string;
  onUpdate: (data: Record<string, unknown>) => void;
}

export function OperationsDecisions({ onUpdate }: OperationsDecisionsProps) {
  const [inventoryLevel, setInventoryLevel] = useState(50);
  const [productionCapacity, setProductionCapacity] = useState(50);
  const [qualityControl, setQualityControl] = useState(70);

  useEffect(() => {
    onUpdate({
      inventoryLevel,
      productionCapacity,
      qualityControl,
    });
  }, [inventoryLevel, productionCapacity, qualityControl, onUpdate]);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Inventory Management</h3>
        <div className="space-y-2">
          <label className="block text-sm text-gray-700">
            Inventory Level: {inventoryLevel}%
          </label>
          <input
            type="range"
            min="0"
            max="100"
            step="10"
            value={inventoryLevel}
            onChange={(e) => setInventoryLevel(Number(e.target.value))}
            className="w-full h-2 bg-red-200 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-xs text-gray-500">
            <span>Low stock</span>
            <span>High stock</span>
          </div>
          <p className="text-xs text-gray-600">
            Low: Lower costs but risk of stockouts | High: Higher costs but always available
          </p>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Production Capacity</h3>
        <div className="space-y-2">
          <label className="block text-sm text-gray-700">
            Capacity Utilization: {productionCapacity}%
          </label>
          <input
            type="range"
            min="0"
            max="100"
            step="10"
            value={productionCapacity}
            onChange={(e) => setProductionCapacity(Number(e.target.value))}
            className="w-full h-2 bg-red-200 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-xs text-gray-500">
            <span>Low</span>
            <span>Maximum</span>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quality Control</h3>
        <div className="space-y-2">
          <label className="block text-sm text-gray-700">
            Quality Standards: {qualityControl}%
          </label>
          <input
            type="range"
            min="0"
            max="100"
            step="10"
            value={qualityControl}
            onChange={(e) => setQualityControl(Number(e.target.value))}
            className="w-full h-2 bg-red-200 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-xs text-gray-500">
            <span>Basic</span>
            <span>Premium</span>
          </div>
          <p className="text-xs text-gray-600">
            Higher quality = better customer satisfaction but higher costs
          </p>
        </div>
      </div>
    </div>
  );
}
