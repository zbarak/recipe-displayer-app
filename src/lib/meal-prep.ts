import { fetchRepoJson } from './data-client'
import { formatAmount } from './recipe-utils'
import type { IngredientGroup, IngredientItem, Recipe } from './recipes'

export type SuitId = 'protein' | 'carb' | 'veggie' | 'soup' | 'any'

export interface MealPrepSuitMeta {
  id: Exclude<SuitId, 'any'>
  label: string
  singular: string
  emoji: string
}

export interface MealPrepPoolCardEntry {
  id: string
  kind: 'recipe' | 'staple'
  suit: Exclude<SuitId, 'any'>
  source_path: string
  emoji?: string
  prep_note?: string
}

export interface MealPrepFavoriteSlot {
  expected_suit: SuitId
  card_id: string | null
}

export interface MealPrepFavoriteDeck {
  id: string
  name: string
  description: string
  slots: MealPrepFavoriteSlot[]
  isCustom?: boolean
}

export interface MealPrepPoolConfig {
  suits: MealPrepSuitMeta[]
  default_hand_slots: SuitId[]
  cards: MealPrepPoolCardEntry[]
  favorite_decks: MealPrepFavoriteDeck[]
}

export interface StapleFileJson {
  title: string
  hebrew_title?: string
  suit: Exclude<SuitId, 'any'>
  emoji?: string
  prep_note?: string
  images?: string[]
  ingredients: IngredientGroup[]
}

export interface CanonicalIngredientDef {
  label: string
  aisle: string
  aliases: string[]
}

export interface IngredientAliasesConfig {
  unit_aliases: Record<string, string>
  ignored_ingredients: string[]
  ingredients: Record<string, CanonicalIngredientDef>
}

export interface ResolvedMealPrepCard {
  id: string
  kind: 'recipe' | 'staple'
  suit: Exclude<SuitId, 'any'>
  sourcePath: string
  title: string
  hebrewTitle: string
  emoji: string
  prepNote: string
  images: string[]
  ingredients: IngredientGroup[]
  ingredientCount: number
}

export interface DeckSlot {
  uid: string
  expectedSuit: SuitId
  cardId: string | null
}

export interface PersistedMealPrepState {
  slots: DeckSlot[]
  loadedFavoriteId: string | null
  isModifiedFromFavorite: boolean
  customFavorites: MealPrepFavoriteDeck[]
  checkedIngredients: Record<string, boolean>
}

export interface CardIngredientUsage {
  cardId: string
  cardTitle: string
  emoji: string
  suit: Exclude<SuitId, 'any'>
  amountSummary: string
  timesDealt: number
}

export interface MergedIngredientRow {
  key: string
  label: string
  aisle: string
  totalSummary: string
  isShared: boolean
  usedInCards: CardIngredientUsage[]
}

export interface DeckIngredientsSummary {
  activeCards: ResolvedMealPrepCard[]
  shared: MergedIngredientRow[]
  single: MergedIngredientRow[]
  totalUniqueIngredients: number
}

export const MEAL_PREP_STORAGE_KEY = 'culinary-notebook:meal-prep-v1'

export type SuitVisualPalette = {
  id: SuitId
  label: string
  singular: string
  pip: string
  accent: string
  ink: string
  wash: string
  border: string
  badgeBg: string
  stripe: string
}

export const SUIT_PALETTES: Record<SuitId, SuitVisualPalette> = {
  protein: {
    id: 'protein',
    label: 'Proteins',
    singular: 'Protein',
    pip: '🥩',
    accent: '#c96148',
    ink: '#802d20',
    wash: '#f7e6e0',
    border: '#dba596',
    badgeBg: '#faeae5',
    stripe: '#c96148',
  },
  carb: {
    id: 'carb',
    label: 'Carbs & Bases',
    singular: 'Carb / Base',
    pip: '🍚',
    accent: '#c68b44',
    ink: '#784b14',
    wash: '#f6ead7',
    border: '#dcc098',
    badgeBg: '#fbf2e4',
    stripe: '#d7a773',
  },
  veggie: {
    id: 'veggie',
    label: 'Veggies & Sides',
    singular: 'Veggie / Side',
    pip: '🥦',
    accent: '#547864',
    ink: '#294536',
    wash: '#e4eee8',
    border: '#b3cbbd',
    badgeBg: '#edf4ef',
    stripe: '#648874',
  },
  soup: {
    id: 'soup',
    label: 'Soups & One-Pot',
    singular: 'Soup / One-Pot',
    pip: '🍲',
    accent: '#4f7785',
    ink: '#25444f',
    wash: '#e3eef2',
    border: '#afc7cf',
    badgeBg: '#ecf4f7',
    stripe: '#5e8694',
  },
  any: {
    id: 'any',
    label: 'Wildcard',
    singular: 'Extra Card',
    pip: '🃏',
    accent: '#8a5c78',
    ink: '#573249',
    wash: '#f0e5ec',
    border: '#cdb4c4',
    badgeBg: '#f6eef3',
    stripe: '#8a5c78',
  },
}

let uidCounter = 0
export function makeSlotUid(prefix = 'slot'): string {
  uidCounter += 1
  return `${prefix}-${Date.now()}-${uidCounter}`
}

export function createDefaultSlots(defaultSuits: SuitId[] = ['protein', 'protein', 'carb', 'carb', 'veggie', 'veggie']): DeckSlot[] {
  return defaultSuits.map((suit, i) => ({
    uid: `default-slot-${i}`,
    expectedSuit: suit,
    cardId: null,
  }))
}

const RENAMED_CARD_IDS: Record<string, string | null> = {
  'steamed-bao-buns-包子': 'steamed-bao-buns',
  'quinoa-beet-patties': null,
  'ultra-crispy-smashed-potatoes-recipetineats': null,
}

function normalizePersistedCardId(rawId: unknown): string | null {
  if (typeof rawId !== 'string' || !rawId) return null
  return rawId in RENAMED_CARD_IDS ? RENAMED_CARD_IDS[rawId] : rawId
}

export function readPersistedMealPrepState(defaultSuits?: SuitId[]): PersistedMealPrepState {
  const fallback: PersistedMealPrepState = {
    slots: createDefaultSlots(defaultSuits),
    loadedFavoriteId: null,
    isModifiedFromFavorite: false,
    customFavorites: [],
    checkedIngredients: {},
  }

  try {
    const raw = localStorage.getItem(MEAL_PREP_STORAGE_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return fallback

    const slots =
      Array.isArray(parsed.slots) && parsed.slots.length > 0
        ? parsed.slots.map((s: Partial<DeckSlot>, idx: number) => ({
            uid: typeof s.uid === 'string' && s.uid ? s.uid : `restored-slot-${idx}`,
            expectedSuit: (s.expectedSuit as SuitId) || 'any',
            cardId: normalizePersistedCardId(s.cardId),
          }))
        : fallback.slots

    return {
      slots,
      loadedFavoriteId: typeof parsed.loadedFavoriteId === 'string' ? parsed.loadedFavoriteId : null,
      isModifiedFromFavorite: Boolean(parsed.isModifiedFromFavorite),
      customFavorites: Array.isArray(parsed.customFavorites)
        ? parsed.customFavorites.map((fav: MealPrepFavoriteDeck) => ({
            ...fav,
            slots: Array.isArray(fav.slots)
              ? fav.slots.map((sl) => ({
                  ...sl,
                  card_id: normalizePersistedCardId(sl.card_id),
                }))
              : [],
          }))
        : [],
      checkedIngredients:
        parsed.checkedIngredients && typeof parsed.checkedIngredients === 'object'
          ? parsed.checkedIngredients
          : {},
    }
  } catch {
    return fallback
  }
}

export function writePersistedMealPrepState(state: PersistedMealPrepState): void {
  try {
    localStorage.setItem(MEAL_PREP_STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Ignore private-mode / quota errors
  }
}

function countIngredientItems(groups: IngredientGroup[] = []): number {
  return groups.reduce((acc, g) => acc + (g.items?.length || 0), 0)
}

export async function loadMealPrepBundle(): Promise<{
  pool: MealPrepPoolConfig
  aliases: IngredientAliasesConfig
  cards: ResolvedMealPrepCard[]
}> {
  const [pool, aliases] = await Promise.all([
    fetchRepoJson<MealPrepPoolConfig>('_meal-prep/pool.json'),
    fetchRepoJson<IngredientAliasesConfig>('_meal-prep/ingredient-aliases.json'),
  ])

  const resolvedCards = await Promise.all(
    pool.cards.map(async (entry): Promise<ResolvedMealPrepCard | null> => {
      try {
        if (entry.kind === 'staple') {
          const staple = await fetchRepoJson<StapleFileJson>(entry.source_path)
          return {
            id: entry.id,
            kind: 'staple',
            suit: entry.suit,
            sourcePath: entry.source_path,
            title: staple.title,
            hebrewTitle: staple.hebrew_title || '',
            emoji: entry.emoji || staple.emoji || SUIT_PALETTES[entry.suit].pip,
            prepNote: entry.prep_note || staple.prep_note || 'Quick staple',
            images: staple.images || [],
            ingredients: staple.ingredients || [],
            ingredientCount: countIngredientItems(staple.ingredients),
          }
        }

        const recipe = await fetchRepoJson<Recipe>(entry.source_path)
        return {
          id: entry.id,
          kind: 'recipe',
          suit: entry.suit,
          sourcePath: entry.source_path,
          title: recipe.title,
          hebrewTitle: recipe.hebrew_title || '',
          emoji: entry.emoji || SUIT_PALETTES[entry.suit].pip,
          prepNote: entry.prep_note || recipe.category || 'Full recipe',
          images: (recipe.images || []).filter(Boolean),
          ingredients: recipe.ingredients || [],
          ingredientCount: countIngredientItems(recipe.ingredients),
        }
      } catch {
        return null
      }
    }),
  )

  return {
    pool,
    aliases,
    cards: resolvedCards.filter((c): c is ResolvedMealPrepCard => c !== null),
  }
}

// ---------------------------------------------------------------------------
// English Canonical Ingredient Resolution & Merging
// ---------------------------------------------------------------------------

function parseFractionNumber(raw: string): number {
  const trimmed = raw.trim()
  if (trimmed.includes(' ')) {
    const [whole, frac] = trimmed.split(/\s+/)
    return Number(whole) + parseFractionNumber(frac)
  }
  if (trimmed.includes('/')) {
    const [num, den] = trimmed.split('/')
    const d = Number(den)
    return d ? Number(num) / d : 0
  }
  return Number(trimmed) || 0
}

function normalizeUnit(rawUnit: string, unitAliases: Record<string, string>): string {
  const cleaned = (rawUnit || '').trim().toLowerCase()
  if (!cleaned) return ''
  return unitAliases[cleaned] || cleaned
}

function extractItemMeasure(
  item: IngredientItem,
  unitAliases: Record<string, string>,
  card: ResolvedMealPrepCard,
): { qty: number; unit: string } {
  if (item.metric_amount && item.metric_amount > 0) {
    return {
      qty: item.metric_amount,
      unit: normalizeUnit(item.metric_unit || '', unitAliases),
    }
  }

  if (item.imperial_amount && item.imperial_amount > 0) {
    return {
      qty: item.imperial_amount,
      unit: normalizeUnit(item.imperial_unit || '', unitAliases),
    }
  }

  if (item.amount && item.amount > 0) {
    // Check if name starts with an explicit Hebrew measure like "3 כפות חמאה"
    const hebMatch = item.name.match(/^(\d+(?:\.\d+)?)\s*(כפות|כף|כפיות|כפית|גרם|כוסות|כוס)\b/)
    if (hebMatch) {
      return {
        qty: Number(hebMatch[1]),
        unit: normalizeUnit(hebMatch[2], unitAliases),
      }
    }

    const normUnit = normalizeUnit(item.unit || '', unitAliases)
    if (!normUnit && card.kind === 'staple' && card.ingredientCount === 1) {
      return { qty: item.amount, unit: 'batch' }
    }
    return { qty: item.amount, unit: normUnit }
  }

  // Fallback for legacy un-structured lines like "▢1 lb / 500g ground pork" or "▢2 tsp soy sauce"
  const metricInline = item.name.match(/\b(\d+(?:\.\d+)?)\s*(g|grams?|ml)\b/i)
  if (metricInline) {
    return {
      qty: Number(metricInline[1]),
      unit: normalizeUnit(metricInline[2], unitAliases),
    }
  }

  const leadingInline = item.name.match(
    /^[▢\s/-]*(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?)\s*(tsp|teaspoons?|tbsp|tablespoons?|cups?|oz|ounces?|lb|pounds?|pinch|cloves?)?\b/i,
  )
  if (leadingInline) {
    const qty = parseFractionNumber(leadingInline[1])
    if (qty > 0) {
      const rawU = (leadingInline[2] || '').toLowerCase()
      const mapped = rawU.startsWith('clove') ? '' : normalizeUnit(rawU, unitAliases)
      return { qty, unit: mapped }
    }
  }

  return { qty: 0, unit: '' }
}

function formatUnitTotals(totalsByUnit: Record<string, number>): string {
  const copy = { ...totalsByUnit }

  // Roll 3+ tsp into tbsp when both tbsp and tsp are present
  if (copy.tbsp && copy.tsp && copy.tsp >= 3) {
    const extraTbsp = Math.floor(copy.tsp / 3)
    copy.tbsp += extraTbsp
    copy.tsp = copy.tsp - extraTbsp * 3
    if (copy.tsp < 0.05) delete copy.tsp
  }

  const parts: string[] = []
  for (const [unit, qty] of Object.entries(copy)) {
    if (qty <= 0) continue
    if (unit === 'batch') {
      parts.push(qty === 1 ? '1 prep batch' : `${formatAmount(qty, '')} prep batches`)
    } else if (unit === '') {
      parts.push(`${formatAmount(qty, '')}x`)
    } else {
      parts.push(`${formatAmount(qty, unit)} ${unit}`)
    }
  }

  return parts.length > 0 ? parts.join(' + ') : 'to taste'
}

function cleanFallbackEnglishName(rawName: string): string {
  const stripped = rawName
    .replace(/^[▢\s/-]+/, '')
    .replace(/\([^)]*\)/g, '')
    .split(',')[0]
    .trim()
  return stripped ? stripped.charAt(0).toUpperCase() + stripped.slice(1) : rawName
}

export function summarizeDeckIngredients(
  slots: DeckSlot[],
  cardsById: Map<string, ResolvedMealPrepCard>,
  aliasesConfig: IngredientAliasesConfig | null,
): DeckIngredientsSummary {
  const dealtCards: ResolvedMealPrepCard[] = []
  for (const slot of slots) {
    if (!slot.cardId) continue
    const card = cardsById.get(slot.cardId)
    if (card) dealtCards.push(card)
  }

  if (!aliasesConfig || dealtCards.length === 0) {
    return { activeCards: dealtCards, shared: [], single: [], totalUniqueIngredients: 0 }
  }

  // Build longest-alias-first lookup table
  const aliasPairs: { alias: string; key: string; label: string; aisle: string }[] = []
  for (const [key, def] of Object.entries(aliasesConfig.ingredients)) {
    for (const alias of def.aliases) {
      aliasPairs.push({
        alias: alias.toLowerCase().trim(),
        key,
        label: def.label,
        aisle: def.aisle || 'Other',
      })
    }
  }
  aliasPairs.sort((a, b) => b.alias.length - a.alias.length)

  const ignoredList = (aliasesConfig.ignored_ingredients || []).map((s) => s.toLowerCase().trim())

  type Accumulator = {
    key: string
    label: string
    aisle: string
    totalsByUnit: Record<string, number>
    perCard: Map<
      string,
      {
        card: ResolvedMealPrepCard
        totalsByUnit: Record<string, number>
        slotsUsed: Set<number>
      }
    >
  }

  const merged = new Map<string, Accumulator>()

  dealtCards.forEach((card, slotAppearanceIdx) => {
    for (const section of card.ingredients || []) {
      for (const item of section.items || []) {
        const rawLower = (item.name || '').trim().toLowerCase()
        if (!rawLower) continue

        let matched = aliasPairs.find((p) => rawLower.includes(p.alias))
        if (!matched) {
          if (ignoredList.some((ig) => rawLower === ig || rawLower.includes(ig))) {
            continue
          }
          const fallbackKey = cleanFallbackEnglishName(item.name).toLowerCase()
          matched = {
            alias: rawLower,
            key: `raw:${fallbackKey}`,
            label: cleanFallbackEnglishName(item.name),
            aisle: 'Other',
          }
        }

        const measure = extractItemMeasure(item, aliasesConfig.unit_aliases || {}, card)

        if (!merged.has(matched.key)) {
          merged.set(matched.key, {
            key: matched.key,
            label: matched.label,
            aisle: matched.aisle,
            totalsByUnit: {},
            perCard: new Map(),
          })
        }

        const acc = merged.get(matched.key)!
        if (measure.qty > 0) {
          acc.totalsByUnit[measure.unit] = (acc.totalsByUnit[measure.unit] || 0) + measure.qty
        }

        if (!acc.perCard.has(card.id)) {
          acc.perCard.set(card.id, {
            card,
            totalsByUnit: {},
            slotsUsed: new Set(),
          })
        }
        const cardAcc = acc.perCard.get(card.id)!
        cardAcc.slotsUsed.add(slotAppearanceIdx)
        if (measure.qty > 0) {
          cardAcc.totalsByUnit[measure.unit] =
            (cardAcc.totalsByUnit[measure.unit] || 0) + measure.qty
        }
      }
    }
  })

  const allRows: MergedIngredientRow[] = Array.from(merged.values()).map((acc) => {
    const usedInCards: CardIngredientUsage[] = Array.from(acc.perCard.values()).map((c) => ({
      cardId: c.card.id,
      cardTitle: c.card.title,
      emoji: c.card.emoji,
      suit: c.card.suit,
      amountSummary: formatUnitTotals(c.totalsByUnit),
      timesDealt: c.slotsUsed.size,
    }))

    return {
      key: acc.key,
      label: acc.label,
      aisle: acc.aisle,
      totalSummary: formatUnitTotals(acc.totalsByUnit),
      isShared: usedInCards.length >= 2,
      usedInCards,
    }
  })

  const shared = allRows
    .filter((r) => r.isShared)
    .sort((a, b) => b.usedInCards.length - a.usedInCards.length || a.label.localeCompare(b.label))

  const single = allRows
    .filter((r) => !r.isShared)
    .sort((a, b) => a.aisle.localeCompare(b.aisle) || a.label.localeCompare(b.label))

  return {
    activeCards: dealtCards,
    shared,
    single,
    totalUniqueIngredients: allRows.length,
  }
}
