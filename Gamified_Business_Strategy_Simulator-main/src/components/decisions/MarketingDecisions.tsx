import { useState, useEffect } from 'react';

interface MarketingDecisionsProps {
  businessId: string;
  onUpdate: (data: Record<string, unknown>) => void;
}

export function MarketingDecisions({ onUpdate }: MarketingDecisionsProps) {
  const [adBudget, setAdBudget] = useState(10000);
  const [channels, setChannels] = useState<string[]>(['social']);
  const [pricingStrategy, setPricingStrategy] = useState('competitive');

  useEffect(() => {
  onUpdate({
    adBudget,
    channels,
    pricingStrategy,
  });
}, [adBudget, channels, pricingStrategy]);


  const channelOptions = [
    { value: 'social', label: 'Social Media' },
    { value: 'search', label: 'Search Ads' },
    { value: 'tv', label: 'TV/Radio' },
    { value: 'print', label: 'Print Media' },
  ];

  const toggleChannel = (channel: string) => {
    setChannels((prev) =>
      prev.includes(channel) ? prev.filter((c) => c !== channel) : [...prev, channel]
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Marketing Budget</h3>
        <div className="space-y-2">
          <label className="block text-sm text-gray-700">
            Advertising Budget: ${adBudget.toLocaleString()}
          </label>
          <input
            type="range"
            min="0"
            max="50000"
            step="1000"
            value={adBudget}
            onChange={(e) => setAdBudget(Number(e.target.value))}
            className="w-full h-2 bg-blue-200 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-xs text-gray-500">
            <span>$0</span>
            <span>$50,000</span>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Marketing Channels</h3>
        <div className="grid grid-cols-2 gap-3">
          {channelOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => toggleChannel(option.value)}
              className={`p-4 border-2 rounded-lg font-medium transition ${
                channels.includes(option.value)
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-200 text-gray-700 hover:border-gray-300'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Pricing Strategy</h3>
        <div className="space-y-2">
          {[
            { value: 'premium', label: 'Premium', desc: 'Higher prices, lower volume' },
            { value: 'competitive', label: 'Competitive', desc: 'Market average pricing' },
            { value: 'discount', label: 'Discount', desc: 'Lower prices, higher volume' },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setPricingStrategy(option.value)}
              className={`w-full p-4 border-2 rounded-lg text-left transition ${
                pricingStrategy === option.value
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="font-semibold text-gray-900">{option.label}</div>
              <div className="text-sm text-gray-600">{option.desc}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
