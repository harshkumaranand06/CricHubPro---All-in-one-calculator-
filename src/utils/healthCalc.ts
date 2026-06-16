export interface BMILogicResult {
  bmi: number;
  category: 'Underweight' | 'Normal' | 'Overweight' | 'Obese';
  healthyRange: { min: number; max: number };
  weightDifference: number; // positive means need to lose, negative means need to gain, 0 is normal
  insights: string[];
}

export function calculateBMI(
  weightKg: number,
  heightCm: number
): BMILogicResult {
  const heightM = heightCm / 100;
  const bmi = weightKg / (heightM * heightM);

  let category: 'Underweight' | 'Normal' | 'Overweight' | 'Obese' = 'Normal';
  if (bmi < 18.5) {
    category = 'Underweight';
  } else if (bmi >= 18.5 && bmi < 25) {
    category = 'Normal';
  } else if (bmi >= 25 && bmi < 30) {
    category = 'Overweight';
  } else {
    category = 'Obese';
  }

  // Healthy weight range calculations for the given height
  const minHealthyWeight = 18.5 * (heightM * heightM);
  const maxHealthyWeight = 24.9 * (heightM * heightM);

  let weightDifference = 0;
  if (weightKg < minHealthyWeight) {
    weightDifference = weightKg - minHealthyWeight; // negative
  } else if (weightKg > maxHealthyWeight) {
    weightDifference = weightKg - maxHealthyWeight; // positive
  }

  const roundedBmi = Math.round(bmi * 100) / 100;
  const insights = [
    `Your Body Mass Index (BMI) is ${roundedBmi}, which classifies you as ${category}.`,
    `A healthy weight range for your height is ${Math.round(minHealthyWeight)} kg - ${Math.round(maxHealthyWeight)} kg.`,
  ];

  if (weightDifference > 0) {
    insights.push(`To reach a normal BMI, you should target losing approximately ${Math.round(weightDifference)} kg.`);
  } else if (weightDifference < 0) {
    insights.push(`To reach a normal BMI, you should target gaining approximately ${Math.round(Math.abs(weightDifference))} kg.`);
  } else {
    insights.push('Your weight is in the healthy range! Keep up the good work.');
  }

  return {
    bmi: roundedBmi,
    category,
    healthyRange: { min: Math.round(minHealthyWeight), max: Math.round(maxHealthyWeight) },
    weightDifference: Math.round(weightDifference * 10) / 10,
    insights,
  };
}

export interface CalorieLogicResult {
  bmr: number;
  tdee: number;
  targets: {
    loseWeight: number;
    maintain: number;
    gainWeight: number;
  };
  macros: {
    proteinGrams: number;
    carbGrams: number;
    fatGrams: number;
  };
  insights: string[];
}

export function calculateCalories(
  weightKg: number,
  heightCm: number,
  ageYears: number,
  gender: 'male' | 'female',
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'extra'
): CalorieLogicResult {
  // BMR calculation (Mifflin-St Jeor Equation, which is more modern and accurate than Harris-Benedict)
  let bmr = 0;
  if (gender === 'male') {
    bmr = 10 * weightKg + 6.25 * heightCm - 5 * ageYears + 5;
  } else {
    bmr = 10 * weightKg + 6.25 * heightCm - 5 * ageYears - 161;
  }

  // TDEE multipliers
  const multipliers = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    extra: 1.9,
  };

  const tdee = bmr * multipliers[activityLevel];

  const targets = {
    loseWeight: Math.round(tdee - 500),
    maintain: Math.round(tdee),
    gainWeight: Math.round(tdee + 500),
  };

  // Macro-nutrient split for maintenance (30% Protein, 40% Carbs, 30% Fats)
  // Calories per gram: Protein = 4, Carbs = 4, Fat = 9
  const proteinGrams = Math.round((targets.maintain * 0.3) / 4);
  const carbGrams = Math.round((targets.maintain * 0.4) / 4);
  const fatGrams = Math.round((targets.maintain * 0.3) / 9);

  const insights = [
    `Your Basal Metabolic Rate (BMR) is ${Math.round(bmr)} kcal/day. This is what your body burns at complete rest.`,
    `Accounting for your activity level, your Total Daily Energy Expenditure (TDEE) is ${Math.round(tdee)} kcal/day.`,
    `To lose 0.5 kg of fat per week, your target calorie intake is ${targets.loseWeight} kcal/day.`,
    `To gain 0.5 kg of lean mass per week, your target calorie intake is ${targets.gainWeight} kcal/day.`
  ];

  return { bmr: Math.round(bmr), tdee: Math.round(tdee), targets, macros: { proteinGrams, carbGrams, fatGrams }, insights };
}

export interface WaterLogicResult {
  targetMl: number;
  glasses: number;
  insights: string[];
}

export function calculateWaterIntake(
  weightKg: number,
  exerciseMinutesDaily: number
): WaterLogicResult {
  // Base: 35 ml per kg of body weight
  const baseMl = weightKg * 35;
  // Exercise adjustment: 350ml extra for every 30 minutes of exercise
  const exerciseMl = (exerciseMinutesDaily / 30) * 350;

  const targetMl = baseMl + exerciseMl;
  const glasses = targetMl / 250; // 250ml glass size

  const insights = [
    `Your recommended daily hydration goal is ${Math.round(targetMl)} ml (approx. ${(targetMl / 1000).toFixed(1)} liters).`,
    `This equates to roughly ${Math.round(glasses)} standard glasses (250ml each) of water daily.`,
    `Remember to increase intake by 300-500ml in warm weather or during high-intensity training.`,
    `Tip: Drink 1 glass of water immediately after waking up to reactivate your metabolism.`
  ];

  return {
    targetMl: Math.round(targetMl),
    glasses: Math.round(glasses * 10) / 10,
    insights,
  };
}
