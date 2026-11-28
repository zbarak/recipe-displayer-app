import type { Recipe } from './recipes'

const HEBREW = /[\u0590-\u05FF]/

export function hasHebrew(text?: string) {
  return !!text && HEBREW.test(text)
}

export function isRecipeHebrew(recipe: Recipe) {
  return (
    hasHebrew(recipe.title) ||
    hasHebrew(recipe.description) ||
    hasHebrew(recipe.instructions[0]?.steps[0]?.text)
  )
}

type UnitForms = { singular: string; plural: string }

const HEBREW_UNITS: Record<string, string | UnitForms> = {
  'gram': 'גרם',
  'grams': 'גרם',
  'g': 'גרם',
  'gr': 'גרם',
  'kg': 'ק"ג',
  'ml': 'מ"ל',
  'l': 'ליטר',
  'cup': { singular: 'כוס', plural: 'כוסות' },
  'cups': { singular: 'כוס', plural: 'כוסות' },
  'כוס': { singular: 'כוס', plural: 'כוסות' },
  'כוסות': { singular: 'כוס', plural: 'כוסות' },
  'teaspoon': { singular: 'כפית', plural: 'כפיות' },
  'teaspoons': { singular: 'כפית', plural: 'כפיות' },
  'tsp': { singular: 'כפית', plural: 'כפיות' },
  'כפית': { singular: 'כפית', plural: 'כפיות' },
  'כפיות': { singular: 'כפית', plural: 'כפיות' },
  'tablespoon': { singular: 'כף', plural: 'כפות' },
  'tablespoons': { singular: 'כף', plural: 'כפות' },
  'tbsp': { singular: 'כף', plural: 'כפות' },
  'כף': { singular: 'כף', plural: 'כפות' },
  'כפות': { singular: 'כף', plural: 'כפות' },
  'pound': 'פאונד',
  'pounds': 'פאונד',
  'ounce': { singular: 'אונקיה', plural: 'אונקיות' },
  'ounces': { singular: 'אונקיה', plural: 'אונקיות' },
  'אונקיה': { singular: 'אונקיה', plural: 'אונקיות' },
  'אונקיות': { singular: 'אונקיה', plural: 'אונקיות' },
  'pinch': 'קורט',
  'pinches': 'קורט',
  'generous pinch': 'קורט נדיב',
  'clove': { singular: 'שן', plural: 'שיני' },
  'cloves': { singular: 'שן', plural: 'שיני' },
  'שן': { singular: 'שן', plural: 'שיני' },
  'שיני': { singular: 'שן', plural: 'שיני' },
  'cinnamon stick': { singular: 'מקל קינמון', plural: 'מקלות קינמון' },
  'cinnamon sticks': { singular: 'מקל קינמון', plural: 'מקלות קינמון' },
  'large': 'גדול/ה',
  'medium': 'בינוני/ת',
  'small': 'קטן/ה',
}

const ENGLISH_UNITS: Record<string, UnitForms> = {
  'gram': { singular: 'gram', plural: 'grams' },
  'grams': { singular: 'gram', plural: 'grams' },
  'cup': { singular: 'cup', plural: 'cups' },
  'cups': { singular: 'cup', plural: 'cups' },
  'teaspoon': { singular: 'teaspoon', plural: 'teaspoons' },
  'teaspoons': { singular: 'teaspoon', plural: 'teaspoons' },
  'tablespoon': { singular: 'tablespoon', plural: 'tablespoons' },
  'tablespoons': { singular: 'tablespoon', plural: 'tablespoons' },
  'pound': { singular: 'pound', plural: 'pounds' },
  'pounds': { singular: 'pound', plural: 'pounds' },
  'ounce': { singular: 'ounce', plural: 'ounces' },
  'ounces': { singular: 'ounce', plural: 'ounces' },
  'pinch': { singular: 'pinch', plural: 'pinches' },
  'pinches': { singular: 'pinch', plural: 'pinches' },
  'clove': { singular: 'clove', plural: 'cloves' },
  'cloves': { singular: 'clove', plural: 'cloves' },
  'cinnamon stick': { singular: 'cinnamon stick', plural: 'cinnamon sticks' },
  'cinnamon sticks': { singular: 'cinnamon stick', plural: 'cinnamon sticks' },
}

const DEFAULT_PLURAL_UNITS = new Set([
  'cups',
  'teaspoons',
  'tablespoons',
  'ounces',
  'cloves',
  'cinnamon sticks',
  'כוסות',
  'כפיות',
  'כפות',
  'אונקיות',
  'שיני',
])

export function translateUnit(unit: string, rtl: boolean, amount?: number): string {
  if (!unit) return unit
  const lowerUnit = unit.toLowerCase().trim()
  const isPlural = amount !== undefined ? amount >= 1.03 : DEFAULT_PLURAL_UNITS.has(lowerUnit)

  if (rtl) {
    const entry = HEBREW_UNITS[lowerUnit]
    if (!entry) return unit
    return typeof entry === 'string' ? entry : isPlural ? entry.plural : entry.singular
  }

  if (amount !== undefined) {
    const entry = ENGLISH_UNITS[lowerUnit]
    if (entry) return isPlural ? entry.plural : entry.singular
  }

  return unit
}

const FRACTIONS: [number, string][] = [
  [1 / 8, '⅛'],
  [1 / 4, '¼'],
  [1 / 3, '⅓'],
  [1 / 2, '½'],
  [2 / 3, '⅔'],
  [3 / 4, '¾'],
]

const METRIC_UNITS = /^(g|gr|kg|mg|ml|l|cl|dl|גרם|גר'?|ק"ג|מ"ג|מ"ל|ליטר|ל')$/i

function trimNumber(value: number, maxDecimals: number) {
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: maxDecimals,
    useGrouping: false,
  }).format(value)
}

export function formatAmount(value: number, unit: string) {
  if (!Number.isFinite(value) || value <= 0) return '—'

  if (METRIC_UNITS.test(unit.trim())) {
    if (value >= 100) return trimNumber(Math.round(value), 0)
    if (value >= 10) return trimNumber(value, 1)
    return trimNumber(value, 2)
  }

  const whole = Math.floor(value)
  const remainder = value - whole
  if (remainder < 0.03) return String(whole)
  if (remainder > 0.97) return String(whole + 1)

  const match = FRACTIONS.find(([frac]) => Math.abs(remainder - frac) < 0.03)
  if (match) return whole > 0 ? `${whole}${match[1]}` : match[1]
  return trimNumber(value, 2)
}

export type CategoryCount = {
  name: string
  count: number
}

export function formatNoteDate(date: string, rtl: boolean) {
  const parsed = new Date(`${date}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) return date
  return new Intl.DateTimeFormat(rtl ? 'he-IL' : 'en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed)
}

export function getLabels(rtl: boolean) {
  return rtl
    ? {
        ingredients: 'מצרכים',
        instructions: 'אופן ההכנה',
        notes: 'יומן ניסויים ובדיקות',
        notesEmpty: 'עדיין אין רשומות ניסוי למתכון הזה.',
        batch: 'הגדלת כמות',
        custom: 'מותאם',
        steps: 'שלבים',
        items: 'פריטים',
        reset: 'איפוס',
        source: 'מקור המתכון',
        video: 'סרטון',
        step: 'שלב',
        tips: 'טיפים',
      }
    : {
        ingredients: 'Ingredients',
        instructions: 'Instructions',
        notes: 'Trial & Test Notes',
        notesEmpty: 'No trial notes logged for this recipe yet.',
        batch: 'Batch size',
        custom: 'Custom',
        steps: 'steps',
        items: 'items',
        reset: 'Reset',
        source: 'Original recipe',
        video: 'Watch video',
        step: 'Step',
        tips: 'Tips',
      }
}

export type Labels = ReturnType<typeof getLabels>

export function categoryTrail(recipe: Recipe): string[] {
  return recipe.category ? recipe.category.split('>').map((p) => p.trim()).filter(Boolean) : []
}

export function formatTag(tag: string): string {
  return tag
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
}
