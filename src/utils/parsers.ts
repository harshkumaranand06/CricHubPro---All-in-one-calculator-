export interface FormulaParseResult {
  matched: boolean;
  type: 'gst' | 'unit_convert' | 'bmi' | 'math' | 'none';
  query: string;
  title: string;
  summary: string;
  details: Array<{ label: string; value: string | number }>;
  targetCalculatorId?: string;
}

export function parseSmartFormula(query: string): FormulaParseResult {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) {
    return {
      matched: false,
      type: 'none',
      query,
      title: '',
      summary: '',
      details: [],
    };
  }

  // 1. GST Matches: "10000 + 18% GST", "10000 - 5% gst", "12000 incl 18% gst"
  const gstRegex = /^(\d+(?:\.\d+)?)\s*([\+\-]|incl|plus|minus)\s*(\d+(?:\.\d+)?)\s*%\s*gst$/i;
  const gstMatch = query.match(gstRegex);
  if (gstMatch) {
    const baseVal = parseFloat(gstMatch[1]);
    const operator = gstMatch[2].trim().toLowerCase();
    const rateVal = parseFloat(gstMatch[3]);

    let baseAmount = 0;
    let gstAmount = 0;
    let totalAmount = 0;

    const isExclusive = operator === '+' || operator === 'plus';

    if (isExclusive) {
      baseAmount = baseVal;
      gstAmount = baseVal * (rateVal / 100);
      totalAmount = baseAmount + gstAmount;
    } else {
      // Inclusive
      totalAmount = baseVal;
      baseAmount = totalAmount / (1 + rateVal / 100);
      gstAmount = totalAmount - baseAmount;
    }

    return {
      matched: true,
      type: 'gst',
      query,
      title: 'GST Quick Computation',
      summary: `GST calculation at ${rateVal}% rate.`,
      details: [
        { label: 'Base Amount', value: `₹${Math.round(baseAmount).toLocaleString('en-IN')}` },
        { label: 'GST Amount', value: `₹${Math.round(gstAmount).toLocaleString('en-IN')}` },
        { label: 'Total Amount', value: `₹${Math.round(totalAmount).toLocaleString('en-IN')}` },
      ],
      targetCalculatorId: 'gst',
    };
  }

  // 2. BMI Matches: "bmi 70kg 175cm", "bmi 160lbs 68in", "70kg 175cm bmi"
  // Let's support flexible ordering, look for weight (kg/lbs) and height (cm/in)
  const weightRegex = /(\d+(?:\.\d+)?)\s*(kg|lbs)/i;
  const heightRegex = /(\d+(?:\.\d+)?)\s*(cm|in)/i;

  const wMatch = query.match(weightRegex);
  const hMatch = query.match(heightRegex);
  const containsBmiWord = trimmed.includes('bmi');

  if (wMatch && hMatch && (containsBmiWord || trimmed.startsWith('bmi') || trimmed.endsWith('bmi'))) {
    let weight = parseFloat(wMatch[1]);
    const wUnit = wMatch[2].toLowerCase();
    let height = parseFloat(hMatch[1]);
    const hUnit = hMatch[2].toLowerCase();

    // Normalise to kg and cm
    const normalWeight = wUnit === 'lbs' ? weight * 0.45359237 : weight;
    const normalHeight = hUnit === 'in' ? height * 2.54 : height;

    const heightM = normalHeight / 100;
    const bmi = normalWeight / (heightM * heightM);

    let category = 'Normal';
    if (bmi < 18.5) category = 'Underweight';
    else if (bmi >= 25 && bmi < 30) category = 'Overweight';
    else if (bmi >= 30) category = 'Obese';

    return {
      matched: true,
      type: 'bmi',
      query,
      title: 'BMI Quick Calculator',
      summary: `BMI for ${weight} ${wUnit} and ${height} ${hUnit}`,
      details: [
        { label: 'BMI Index', value: bmi.toFixed(2) },
        { label: 'Category', value: category },
        { label: 'Ideal Weight Range', value: `${Math.round(18.5 * heightM * heightM)} kg - ${Math.round(24.9 * heightM * heightM)} kg` },
      ],
      targetCalculatorId: 'bmi',
    };
  }

  // 3. Time conversions: "25 years to days", "10 years to weeks", "12 weeks to days"
  const timeRegex = /^(\d+(?:\.\d+)?)\s*(year|month|week|day|hr|hour|min|minute)s?\s+(?:to|in)\s*(year|month|week|day|hr|hour|min|minute)s?$/i;
  const timeMatch = query.match(timeRegex);
  if (timeMatch) {
    const val = parseFloat(timeMatch[1]);
    const fromUnit = timeMatch[2].toLowerCase();
    const toUnit = timeMatch[3].toLowerCase();

    const timeRatesInDays: Record<string, number> = {
      year: 365.25,
      month: 30.4375,
      week: 7,
      day: 1,
      hour: 1 / 24,
      hr: 1 / 24,
      minute: 1 / 1440,
      min: 1 / 1440,
    };

    if (timeRatesInDays[fromUnit] && timeRatesInDays[toUnit]) {
      const days = val * timeRatesInDays[fromUnit];
      const converted = days / timeRatesInDays[toUnit];

      // Format result nicely
      let formattedVal = converted.toLocaleString(undefined, { maximumFractionDigits: 4 });

      return {
        matched: true,
        type: 'unit_convert',
        query,
        title: 'Time Conversion',
        summary: `Converting ${val} ${fromUnit}(s) to ${toUnit}(s).`,
        details: [
          { label: 'Original Value', value: `${val} ${fromUnit}(s)` },
          { label: 'Converted Value', value: `${formattedVal} ${toUnit}(s)` },
        ],
        targetCalculatorId: 'units',
      };
    }
  }

  // 4. Basic Unit conversions: "100 miles to km", "50 kg to lbs", "30 Celsius to Fahrenheit"
  // Format: <number> <unit> to <unit>
  const unitRegex = /^(\d+(?:\.\d+)?)\s*([a-zA-Z]+)\s+(?:to|in)\s+([a-zA-Z]+)$/i;
  const unitMatch = query.match(unitRegex);
  if (unitMatch) {
    const val = parseFloat(unitMatch[1]);
    const fromUnit = unitMatch[2].toLowerCase();
    const toUnit = unitMatch[3].toLowerCase();

    // Check simple conversions
    const lengthConversion: Record<string, number> = {
      m: 1, meter: 1, meters: 1,
      km: 1000, kilometer: 1000, kilometers: 1000,
      mile: 1609.344, miles: 1609.344,
      yard: 0.9144, yards: 0.9144,
      foot: 0.3048, feet: 0.3048, ft: 0.3048,
      inch: 0.0254, inches: 0.0254, in: 0.0254,
    };

    const weightConversion: Record<string, number> = {
      kg: 1, kilogram: 1, kilograms: 1,
      g: 0.001, gram: 0.001, grams: 0.001,
      lb: 0.45359237, lbs: 0.45359237, pound: 0.45359237, pounds: 0.45359237,
      oz: 0.0283495, ounces: 0.0283495, ounce: 0.0283495,
    };

    // Celsius and Fahrenheit handled custom
    if ((fromUnit === 'c' || fromUnit === 'celsius') && (toUnit === 'f' || toUnit === 'fahrenheit')) {
      const converted = (val * 9) / 5 + 32;
      return {
        matched: true,
        type: 'unit_convert',
        query,
        title: 'Temperature Conversion',
        summary: 'Celsius to Fahrenheit conversion.',
        details: [
          { label: 'Celsius', value: `${val}°C` },
          { label: 'Fahrenheit', value: `${converted.toFixed(2)}°F` },
        ],
        targetCalculatorId: 'units',
      };
    }

    if ((fromUnit === 'f' || fromUnit === 'fahrenheit') && (toUnit === 'c' || toUnit === 'celsius')) {
      const converted = ((val - 32) * 5) / 9;
      return {
        matched: true,
        type: 'unit_convert',
        query,
        title: 'Temperature Conversion',
        summary: 'Fahrenheit to Celsius conversion.',
        details: [
          { label: 'Fahrenheit', value: `${val}°F` },
          { label: 'Celsius', value: `${converted.toFixed(2)}°C` },
        ],
        targetCalculatorId: 'units',
      };
    }

    // Standard metric scale conversions
    if (lengthConversion[fromUnit] && lengthConversion[toUnit]) {
      const meters = val * lengthConversion[fromUnit];
      const converted = meters / lengthConversion[toUnit];
      return {
        matched: true,
        type: 'unit_convert',
        query,
        title: 'Length Conversion',
        summary: `Converting ${val} ${fromUnit} to ${toUnit}.`,
        details: [
          { label: 'Input', value: `${val} ${fromUnit}` },
          { label: 'Output', value: `${converted.toLocaleString(undefined, { maximumFractionDigits: 5 })} ${toUnit}` },
        ],
        targetCalculatorId: 'units',
      };
    }

    if (weightConversion[fromUnit] && weightConversion[toUnit]) {
      const kgs = val * weightConversion[fromUnit];
      const converted = kgs / weightConversion[toUnit];
      return {
        matched: true,
        type: 'unit_convert',
        query,
        title: 'Weight Conversion',
        summary: `Converting ${val} ${fromUnit} to ${toUnit}.`,
        details: [
          { label: 'Input', value: `${val} ${fromUnit}` },
          { label: 'Output', value: `${converted.toLocaleString(undefined, { maximumFractionDigits: 5 })} ${toUnit}` },
        ],
        targetCalculatorId: 'units',
      };
    }
  }

  // 5. Standard Safe Math evaluator: e.g. "12000 * 1.18", "(1000 + 500) / 2"
  // Keep characters strictly to: numbers, decimal points, spaces, operators (+, -, *, /, %), brackets
  const safeMathRegex = /^[0-9\+\-\*\/\(\)\.\s]+$/;
  if (safeMathRegex.test(trimmed)) {
    // Avoid double operators or other bugs that cause eval issues
    try {
      // Use Function constructor instead of eval to prevent global scope leakage
      // Strip spaces first
      const cleanExpr = trimmed.replace(/\s+/g, '');
      const result = new Function(`return (${cleanExpr})`)();

      if (typeof result === 'number' && !isNaN(result) && isFinite(result)) {
        return {
          matched: true,
          type: 'math',
          query,
          title: 'Math Expression Evaluator',
          summary: 'Direct mathematical operation.',
          details: [
            { label: 'Expression', value: query },
            { label: 'Result', value: result.toLocaleString(undefined, { maximumFractionDigits: 4 }) },
          ],
        };
      }
    } catch (e) {
      // Not a valid math expression, ignore and let standard search take over
    }
  }

  return {
    matched: false,
    type: 'none',
    query,
    title: '',
    summary: '',
    details: [],
  };
}
