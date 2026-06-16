export interface AmortizationPeriod {
  month: number;
  principalPaid: number;
  interestPaid: number;
  remainingBalance: number;
}

export interface EMILogicResult {
  emi: number;
  totalInterest: number;
  totalPayment: number;
  interestPercentage: number;
  schedule: AmortizationPeriod[];
  insights: string[];
}

export function calculateEMI(
  principal: number,
  annualRate: number,
  tenureYears: number
): EMILogicResult {
  const monthlyRate = annualRate / 12 / 100;
  const totalMonths = tenureYears * 12;

  let emi = 0;
  if (monthlyRate === 0) {
    emi = principal / totalMonths;
  } else {
    emi =
      (principal * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) /
      (Math.pow(1 + monthlyRate, totalMonths) - 1);
  }

  const totalPayment = emi * totalMonths;
  const totalInterest = totalPayment - principal;
  const interestPercentage = (totalInterest / totalPayment) * 100;

  // Monthly Amortization Schedule
  const schedule: AmortizationPeriod[] = [];
  let remainingBalance = principal;

  for (let m = 1; m <= totalMonths; m++) {
    const interestPaid = remainingBalance * monthlyRate;
    const principalPaid = emi - interestPaid;
    remainingBalance = Math.max(0, remainingBalance - principalPaid);

    // Subsample for visual performance (e.g. yearly or bi-yearly snapshots for charting, or all months if we want to show a short list)
    // To keep charts clean, we can sample 12-month intervals for the chart
    if (m % 12 === 0 || m === totalMonths) {
      schedule.push({
        month: m,
        principalPaid: Math.round(principalPaid * 12), // Annual aggregate
        interestPaid: Math.round(interestPaid * 12),
        remainingBalance: Math.round(remainingBalance),
      });
    }
  }

  const insights = [
    `Your monthly EMI is ₹${Math.round(emi).toLocaleString('en-IN')}.`,
    `You will pay ₹${Math.round(totalInterest).toLocaleString('en-IN')} in interest, which accounts for ${interestPercentage.toFixed(1)}% of your total loan repayment.`,
    `For every ₹1 you borrow, you will pay back ₹${(totalPayment / principal).toFixed(2)} total.`
  ];

  return { emi, totalInterest, totalPayment, interestPercentage, schedule, insights };
}

export interface GSTLogicResult {
  baseAmount: number;
  gstAmount: number;
  totalAmount: number;
  insights: string[];
}

export function calculateGST(
  amount: number,
  rate: number,
  isInclusive: boolean
): GSTLogicResult {
  let baseAmount = 0;
  let gstAmount = 0;
  let totalAmount = 0;

  if (isInclusive) {
    totalAmount = amount;
    baseAmount = amount / (1 + rate / 100);
    gstAmount = totalAmount - baseAmount;
  } else {
    baseAmount = amount;
    gstAmount = amount * (rate / 100);
    totalAmount = baseAmount + gstAmount;
  }

  const insights = isInclusive
    ? [
        `Base amount is ₹${Math.round(baseAmount).toLocaleString('en-IN')}.`,
        `GST of ${rate}% accounts for ₹${Math.round(gstAmount).toLocaleString('en-IN')} of the total ₹${Math.round(totalAmount).toLocaleString('en-IN')}.`
      ]
    : [
        `Adding ${rate}% GST to ₹${Math.round(baseAmount).toLocaleString('en-IN')} yields a total of ₹${Math.round(totalAmount).toLocaleString('en-IN')}.`,
        `The GST tax portion is ₹${Math.round(gstAmount).toLocaleString('en-IN')}.`
      ];

  return { baseAmount, gstAmount, totalAmount, insights };
}

export interface SIPPeriod {
  year: number;
  totalInvested: number;
  futureValue: number;
  growth: number;
}

export interface SIPLogicResult {
  totalInvested: number;
  futureValue: number;
  interestEarned: number;
  schedule: SIPPeriod[];
  insights: string[];
}

export function calculateSIP(
  monthlyInvestment: number,
  annualRate: number,
  tenureYears: number
): SIPLogicResult {
  const i = annualRate / 12 / 100;
  const n = tenureYears * 12;

  let futureValue = 0;
  if (i === 0) {
    futureValue = monthlyInvestment * n;
  } else {
    // Formula for SIP (investment at beginning of period)
    futureValue =
      monthlyInvestment *
      ((Math.pow(1 + i, n) - 1) / i) *
      (1 + i);
  }

  const totalInvested = monthlyInvestment * n;
  const interestEarned = futureValue - totalInvested;

  // Yearly projections
  const schedule: SIPPeriod[] = [];
  for (let y = 1; y <= tenureYears; y++) {
    const months = y * 12;
    let yFutureValue = 0;
    if (i === 0) {
      yFutureValue = monthlyInvestment * months;
    } else {
      yFutureValue =
        monthlyInvestment *
        ((Math.pow(1 + i, months) - 1) / i) *
        (1 + i);
    }
    const yInvested = monthlyInvestment * months;
    schedule.push({
      year: y,
      totalInvested: Math.round(yInvested),
      futureValue: Math.round(yFutureValue),
      growth: Math.round(Math.max(0, yFutureValue - yInvested)),
    });
  }

  // Cost of delay insight:
  const delay5YearsValue = tenureYears > 5 ? 
    futureValue - calculateSIP(monthlyInvestment, annualRate, tenureYears - 5).futureValue : 0;

  const insights = [
    `Total investment over ${tenureYears} years: ₹${Math.round(totalInvested).toLocaleString('en-IN')}.`,
    `Total growth / interest earned: ₹${Math.round(interestEarned).toLocaleString('en-IN')}.`,
    futureValue > totalInvested * 2 
      ? `Your investment is projected to more than double, compounding to ₹${Math.round(futureValue).toLocaleString('en-IN')}!`
      : `Your wealth compounds to ₹${Math.round(futureValue).toLocaleString('en-IN')}.`
  ];

  if (delay5YearsValue > 0) {
    insights.push(`Cost of Delay: Waiting just 5 years to start this SIP would reduce your maturity amount by ₹${Math.round(delay5YearsValue).toLocaleString('en-IN')}.`);
  }

  return { totalInvested, futureValue, interestEarned, schedule, insights };
}

export interface CompoundLogicResult {
  totalInvested: number;
  futureValue: number;
  interestEarned: number;
  schedule: Array<{ year: number; balance: number; interestEarned: number }>;
  insights: string[];
}

export function calculateCompoundInterest(
  principal: number,
  annualRate: number,
  tenureYears: number,
  frequency: number // 1 = yearly, 4 = quarterly, 12 = monthly
): CompoundLogicResult {
  const r = annualRate / 100;
  const n = frequency;

  const futureValue = principal * Math.pow(1 + r / n, n * tenureYears);
  const interestEarned = futureValue - principal;

  const schedule = [];
  let currentBalance = principal;

  for (let y = 1; y <= tenureYears; y++) {
    const yBalance = principal * Math.pow(1 + r / n, n * y);
    const prevBalance = y === 1 ? principal : principal * Math.pow(1 + r / n, n * (y - 1));
    schedule.push({
      year: y,
      balance: Math.round(yBalance),
      interestEarned: Math.round(yBalance - prevBalance),
    });
  }

  const frequencyText = frequency === 12 ? 'monthly' : frequency === 4 ? 'quarterly' : 'yearly';
  const insights = [
    `Initial investment of ₹${principal.toLocaleString('en-IN')} grows to ₹${Math.round(futureValue).toLocaleString('en-IN')} with ${frequencyText} compounding.`,
    `Compounding interest adds ₹${Math.round(interestEarned).toLocaleString('en-IN')} of extra wealth.`,
    `Your effective annual yield (EAY) is ${((Math.pow(1 + r / n, n) - 1) * 100).toFixed(2)}%.`
  ];

  return { totalInvested: principal, futureValue, interestEarned, schedule, insights };
}

export interface LoanAffordabilityResult {
  maxAffordableEMI: number;
  affordableLoanAmount: number;
  dtiRatio: number;
  isSafe: boolean;
  insights: string[];
}

export function calculateLoanAffordability(
  monthlyIncome: number,
  existingEMI: number,
  interestRate: number,
  tenureYears: number
): LoanAffordabilityResult {
  // Safe DTI threshold is 35% of gross monthly income
  const safeEMILimit = monthlyIncome * 0.35;
  const maxAffordableEMI = Math.max(0, safeEMILimit - existingEMI);

  const monthlyRate = interestRate / 12 / 100;
  const totalMonths = tenureYears * 12;

  let affordableLoanAmount = 0;
  if (maxAffordableEMI > 0) {
    if (monthlyRate === 0) {
      affordableLoanAmount = maxAffordableEMI * totalMonths;
    } else {
      affordableLoanAmount =
        (maxAffordableEMI * (Math.pow(1 + monthlyRate, totalMonths) - 1)) /
        (monthlyRate * Math.pow(1 + monthlyRate, totalMonths));
    }
  }

  const totalEMIWithNew = existingEMI + maxAffordableEMI;
  const dtiRatio = (totalEMIWithNew / monthlyIncome) * 100;
  const isSafe = dtiRatio <= 36; // standard buffer

  const insights = [
    `Based on a standard 35% Debt-to-Income (DTI) ratio, your safe monthly EMI limit is ₹${Math.round(safeEMILimit).toLocaleString('en-IN')}.`,
    existingEMI > 0 
      ? `After subtracting your existing EMIs (₹${existingEMI.toLocaleString('en-IN')}), your remaining affordable EMI is ₹${Math.round(maxAffordableEMI).toLocaleString('en-IN')}/month.`
      : `With zero existing debt, you can afford a full monthly EMI of ₹${Math.round(maxAffordableEMI).toLocaleString('en-IN')}.`,
    maxAffordableEMI > 0
      ? `At ${interestRate}% interest rate over ${tenureYears} years, this translates to a maximum affordable loan of ₹${Math.round(affordableLoanAmount).toLocaleString('en-IN')}.`
      : `Your current debt obligations already exceed 35% of your income. It is highly recommended to lower debt before applying for a new loan.`
  ];

  return {
    maxAffordableEMI,
    affordableLoanAmount,
    dtiRatio,
    isSafe,
    insights,
  };
}
