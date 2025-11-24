interface DecisionData {
  marketing?: {
    adBudget: number;
    channels: string[];
    pricingStrategy: string;
  };
  finance?: {
    loanAmount: number;
    profitMargin: number;
    investmentLevel: number;
  };
  hr?: {
    hiring: number;
    salaryIncrease: number;
    trainingBudget: number;
  };
  operations?: {
    inventoryLevel: number;
    productionCapacity: number;
    qualityControl: number;
  };
}

interface CurrentMetrics {
  revenue: number;
  expenses: number;
  customer_satisfaction: number;
  employee_morale: number;
  market_share: number;
  brand_awareness: number;
  current_capital: number;
}

interface EventImpact {
  revenue?: number;
  expenses?: number;
  customer_satisfaction?: number;
  employee_morale?: number;
  market_share?: number;
  brand_awareness?: number;
}

export class SimulationEngine {
  private baseRevenue: number;
  private baseExpenses: number;

  constructor(industry: string, startingCapital: number) {
    this.baseRevenue = this.calculateBaseRevenue(industry, startingCapital);
    this.baseExpenses = this.calculateBaseExpenses(industry, startingCapital);
  }

  private calculateBaseRevenue(industry: string, capital: number): number {
    const multipliers: Record<string, number> = {
      retail: 0.15,
      tech: 0.12,
      manufacturing: 0.18,
      service: 0.14,
      food: 0.20,
      healthcare: 0.13,
    };
    return capital * (multipliers[industry] || 0.15);
  }

  private calculateBaseExpenses(industry: string, capital: number): number {
    const multipliers: Record<string, number> = {
      retail: 0.12,
      tech: 0.10,
      manufacturing: 0.15,
      service: 0.11,
      food: 0.16,
      healthcare: 0.12,
    };
    return capital * (multipliers[industry] || 0.12);
  }

  calculateRoundOutcome(
    decisions: DecisionData,
    currentMetrics: CurrentMetrics,
    eventImpacts: EventImpact[] = []
  ) {
    let revenue = this.baseRevenue;
    let expenses = this.baseExpenses;
    let customerSatisfaction = currentMetrics.customer_satisfaction;
    let employeeMorale = currentMetrics.employee_morale;
    let marketShare = currentMetrics.market_share;
    let brandAwareness = currentMetrics.brand_awareness;

    if (decisions.marketing) {
      const { adBudget, channels, pricingStrategy } = decisions.marketing;

      const adEffect = Math.min(adBudget / 10000, 30);
      brandAwareness = Math.min(100, brandAwareness + adEffect * 0.5);
      revenue += adBudget * (channels.length * 0.8);
      expenses += adBudget;

      if (pricingStrategy === 'premium') {
        revenue *= 1.2;
        customerSatisfaction -= 5;
      } else if (pricingStrategy === 'competitive') {
        revenue *= 1.1;
        marketShare += 2;
      } else if (pricingStrategy === 'discount') {
        revenue *= 0.9;
        marketShare += 5;
        customerSatisfaction += 3;
      }
    }

    if (decisions.finance) {
      const { loanAmount, profitMargin, investmentLevel } = decisions.finance;

      if (loanAmount > 0) {
        revenue += loanAmount;
        expenses += loanAmount * 0.05;
      }

      revenue *= (1 + profitMargin / 100);

      if (investmentLevel > 50) {
        expenses += currentMetrics.current_capital * (investmentLevel / 1000);
        brandAwareness += investmentLevel / 20;
      }
    }

    if (decisions.hr) {
      const { hiring, salaryIncrease, trainingBudget } = decisions.hr;

      if (hiring > 0) {
        expenses += hiring * 50000;
        revenue += hiring * 30000;
        employeeMorale += Math.min(hiring * 2, 10);
      }

      if (salaryIncrease > 0) {
        expenses += (expenses * salaryIncrease) / 100;
        employeeMorale += salaryIncrease * 2;
      }

      if (trainingBudget > 0) {
        expenses += trainingBudget;
        employeeMorale += Math.min(trainingBudget / 1000, 15);
        customerSatisfaction += Math.min(trainingBudget / 2000, 10);
      }
    }

    if (decisions.operations) {
      const { inventoryLevel, productionCapacity, qualityControl } = decisions.operations;

      if (inventoryLevel > 70) {
        expenses += currentMetrics.current_capital * 0.02;
        revenue += currentMetrics.current_capital * 0.03;
      } else if (inventoryLevel < 30) {
        customerSatisfaction -= 10;
      }

      if (productionCapacity > 70) {
        revenue *= 1.15;
        expenses *= 1.12;
      }

      if (qualityControl > 70) {
        customerSatisfaction += 10;
        brandAwareness += 5;
        expenses *= 1.08;
      } else if (qualityControl < 40) {
        customerSatisfaction -= 15;
      }
    }

    eventImpacts.forEach((impact) => {
      if (impact.revenue) revenue += impact.revenue;
      if (impact.expenses) expenses += impact.expenses;
      if (impact.customer_satisfaction) customerSatisfaction += impact.customer_satisfaction;
      if (impact.employee_morale) employeeMorale += impact.employee_morale;
      if (impact.market_share) marketShare += impact.market_share;
      if (impact.brand_awareness) brandAwareness += impact.brand_awareness;
    });

    revenue *= (1 + customerSatisfaction / 200);
    revenue *= (1 + employeeMorale / 250);
    revenue *= (1 + marketShare / 150);

    const profit = revenue - expenses;
    const cashflow = currentMetrics.current_capital + profit;

    customerSatisfaction = Math.max(0, Math.min(100, customerSatisfaction));
    employeeMorale = Math.max(0, Math.min(100, employeeMorale));
    marketShare = Math.max(0, Math.min(100, marketShare));
    brandAwareness = Math.max(0, Math.min(100, brandAwareness));

    return {
      revenue: Math.round(revenue),
      expenses: Math.round(expenses),
      profit: Math.round(profit),
      cashflow: Math.round(cashflow),
      customer_satisfaction: Math.round(customerSatisfaction),
      employee_morale: Math.round(employeeMorale),
      market_share: Math.round(marketShare * 10) / 10,
      brand_awareness: Math.round(brandAwareness),
    };
  }

  shouldTriggerEvent(probability: number): boolean {
    return Math.random() < probability;
  }

  generateRandomEvent(): EventImpact {
    const eventTypes = [
      {
        impact: { revenue: -10000, customer_satisfaction: -10 },
        probability: 0.15,
      },
      {
        impact: { revenue: 15000, market_share: 5 },
        probability: 0.10,
      },
      {
        impact: { expenses: 8000, employee_morale: -15 },
        probability: 0.12,
      },
      {
        impact: { brand_awareness: 15, customer_satisfaction: 10 },
        probability: 0.08,
      },
    ];

    const selectedEvent = eventTypes[Math.floor(Math.random() * eventTypes.length)];
    return this.shouldTriggerEvent(selectedEvent.probability) ? selectedEvent.impact : {};
  }
}
