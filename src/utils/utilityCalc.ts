// Age Calculator Logic
export interface AgeLogicResult {
  years: number;
  months: number;
  days: number;
  nextBirthday: { months: number; days: number };
  stats: {
    totalMonths: number;
    totalWeeks: number;
    totalDays: number;
    totalHours: number;
    totalMinutes: number;
  };
  insights: string[];
}

export function calculateAge(birthDateStr: string, targetDateStr: string = new Date().toISOString().split('T')[0]): AgeLogicResult {
  const birthDate = new Date(birthDateStr);
  const targetDate = new Date(targetDateStr);

  let years = targetDate.getFullYear() - birthDate.getFullYear();
  let months = targetDate.getMonth() - birthDate.getMonth();
  let days = targetDate.getDate() - birthDate.getDate();

  if (days < 0) {
    months--;
    // Get days in previous month
    const prevMonth = new Date(targetDate.getFullYear(), targetDate.getMonth(), 0);
    days += prevMonth.getDate();
  }

  if (months < 0) {
    years--;
    months += 12;
  }

  // Next Birthday countdown
  const nextBDay = new Date(targetDate.getFullYear(), birthDate.getMonth(), birthDate.getDate());
  if (nextBDay < targetDate) {
    nextBDay.setFullYear(targetDate.getFullYear() + 1);
  }
  const diffTime = nextBDay.getTime() - targetDate.getTime();
  const diffDaysTotal = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  const nextBDayMonths = Math.floor(diffDaysTotal / 30.44);
  const nextBDayDays = Math.round(diffDaysTotal % 30.44);

  // Stats
  const diffMs = targetDate.getTime() - birthDate.getTime();
  const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const totalMonths = Math.floor(totalDays / 30.4375);
  const totalWeeks = Math.floor(totalDays / 7);
  const totalHours = totalDays * 24;
  const totalMinutes = totalHours * 60;

  const insights = [
    `Your exact age is ${years} years, ${months} months, and ${days} days.`,
    `You have lived for approximately ${totalDays.toLocaleString()} days.`,
    diffDaysTotal === 0 || diffDaysTotal === 365
      ? "Happy Birthday! Today marks the start of a brand new chapter!"
      : `Your next birthday is in ${nextBDayMonths} months and ${nextBDayDays} days (${diffDaysTotal} days remaining).`
  ];

  return {
    years,
    months,
    days,
    nextBirthday: { months: nextBDayMonths, days: nextBDayDays },
    stats: {
      totalMonths,
      totalWeeks,
      totalDays,
      totalHours,
      totalMinutes,
    },
    insights,
  };
}

// Percentage Calculator Logic
export function calculatePercentageOf(percent: number, total: number): number {
  return (percent / 100) * total;
}

export function calculatePercentageRatio(value: number, total: number): number {
  if (total === 0) return 0;
  return (value / total) * 100;
}

export function calculatePercentageChange(original: number, current: number): number {
  if (original === 0) return 0;
  return ((current - original) / original) * 100;
}

// Unit Converter Logic
export type UnitCategory = 'length' | 'weight' | 'temperature' | 'area' | 'volume';

export const unitConversions: Record<UnitCategory, { units: string[]; base: string; rates: Record<string, number | ((val: number, reverse?: boolean) => number)> }> = {
  length: {
    units: ['meters', 'kilometers', 'miles', 'yards', 'feet', 'inches'],
    base: 'meters',
    rates: {
      meters: 1,
      kilometers: 0.001,
      miles: 0.000621371,
      yards: 1.09361,
      feet: 3.28084,
      inches: 39.3701,
    },
  },
  weight: {
    units: ['kilograms', 'grams', 'pounds', 'ounces'],
    base: 'kilograms',
    rates: {
      kilograms: 1,
      grams: 1000,
      pounds: 2.20462,
      ounces: 35.274,
    },
  },
  temperature: {
    units: ['celsius', 'fahrenheit', 'kelvin'],
    base: 'celsius',
    rates: {
      celsius: 1,
      fahrenheit: (val: number, rev?: boolean) => (rev ? ((val - 32) * 5) / 9 : (val * 9) / 5 + 32),
      kelvin: (val: number, rev?: boolean) => (rev ? val - 273.15 : val + 273.15),
    },
  },
  area: {
    units: ['squareMeters', 'squareKilometers', 'squareMiles', 'acres'],
    base: 'squareMeters',
    rates: {
      squareMeters: 1,
      squareKilometers: 0.000001,
      squareMiles: 0.000000386102,
      acres: 0.000247105,
    },
  },
  volume: {
    units: ['liters', 'milliliters', 'gallons', 'cups'],
    base: 'liters',
    rates: {
      liters: 1,
      milliliters: 1000,
      gallons: 0.264172,
      cups: 4.22675,
    },
  },
};

export function convertUnits(value: number, from: string, to: string, category: UnitCategory): number {
  if (from === to) return value;
  const config = unitConversions[category];

  // Convert from input to base
  let baseValue = value;
  const fromRate = config.rates[from];

  if (typeof fromRate === 'function') {
    baseValue = fromRate(value, true); // Convert to Celsius/Base
  } else {
    baseValue = value / fromRate;
  }

  // Convert from base to target
  let finalValue = baseValue;
  const toRate = config.rates[to];

  if (typeof toRate === 'function') {
    finalValue = toRate(baseValue, false); // Convert from Celsius/Base
  } else {
    finalValue = baseValue * toRate;
  }

  return Math.round(finalValue * 100000) / 100000;
}

// Time Zone Converter Logic
export interface TimeZoneOption {
  code: string;
  name: string;
  iana: string;
}

export const timeZones: TimeZoneOption[] = [
  { code: 'UTC', name: 'Coordinated Universal Time', iana: 'UTC' },
  { code: 'IST', name: 'Indian Standard Time', iana: 'Asia/Kolkata' },
  { code: 'EST', name: 'Eastern Standard Time', iana: 'America/New_York' },
  { code: 'PST', name: 'Pacific Standard Time', iana: 'America/Los_Angeles' },
  { code: 'GMT', name: 'Greenwich Mean Time', iana: 'Europe/London' },
  { code: 'JST', name: 'Japan Standard Time', iana: 'Asia/Tokyo' },
  { code: 'AEST', name: 'Australian Eastern Time', iana: 'Australia/Sydney' },
  { code: 'CET', name: 'Central European Time', iana: 'Europe/Paris' },
];

export function convertTimeZone(timeStr: string, fromZone: string, toZone: string): string {
  const fromTz = timeZones.find((tz) => tz.code === fromZone || tz.iana === fromZone);
  const toTz = timeZones.find((tz) => tz.code === toZone || tz.iana === toZone);

  if (!fromTz || !toTz) return timeStr;

  try {
    // We can parse the input time (assumed format HH:MM, referencing today's date)
    const [hours, minutes] = timeStr.split(':').map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);

    // Convert local time to standard ISO in target tz
    const options: Intl.DateTimeFormatOptions = {
      timeZone: toTz.iana,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    };

    // Format utilizing the target timezone
    const formatter = new Intl.DateTimeFormat([], options);
    const formatted = formatter.format(date);
    return formatted;
  } catch (e) {
    return timeStr;
  }
}
