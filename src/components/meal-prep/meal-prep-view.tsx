import { useEffect, useMemo, useState } from 'react'
import {
  BookmarkPlus,
  BookOpen,
  ClipboardList,
  Dices,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  SUIT_PALETTES,
  createDefaultSlots,
  makeSlotUid,
  summarizeDeckIngredients,
  type DeckSlot,
  type IngredientAliasesConfig,
  type MealPrepFavoriteDeck,
  type MealPrepPoolConfig,
  type PersistedMealPrepState,
  type ResolvedMealPrepCard,
  type SuitId,
} from '@/lib/meal-prep'
import { cn } from '@/lib/utils'
import { DeckSummaryModal } from './deck-summary-modal'

function WavyUnderline({ className, width = 124 }: { className?: string; width?: number }) {
  return (
    <svg
      width={width}
      height="10"
      viewBox="0 0 124 10"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('text-moss-deep', className)}
      aria-hidden="true"
    >
      <path
        d="M2 5.5C9.5 1.5 17 9.5 24.5 5.5C32 1.5 39.5 9.5 47 5.5C54.5 1.5 62 9.5 69.5 5.5C77 1.5 84.5 9.5 92 5.5C99.5 1.5 107 9.5 114.5 5.5C117.5 3.9 120 3.5 122 4.5"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

type MealPrepViewProps = {
  pool: MealPrepPoolConfig | null
  aliases: IngredientAliasesConfig | null
  cards: ResolvedMealPrepCard[]
  loading: boolean
  deckState: PersistedMealPrepState
  onUpdateDeckState: (updater: (prev: PersistedMealPrepState) => PersistedMealPrepState) => void
  onOpenRecipe: (recipePath: string) => void
  externalSuitFilter?: SuitId | 'all' | null
  onClearExternalSuitFilter?: () => void
}

export function MealPrepView({
  pool,
  aliases,
  cards,
  loading,
  deckState,
  onUpdateDeckState,
  onOpenRecipe,
  externalSuitFilter,
  onClearExternalSuitFilter,
}: MealPrepViewProps) {
  const [activeSlotIdx, setActiveSlotIdx] = useState<number | null>(null)
  const [suitFilter, setSuitFilter] = useState<'all' | Exclude<SuitId, 'any'>>('all')
  const [kindFilter, setKindFilter] = useState<'all' | 'recipe' | 'staple'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [summaryOpen, setSummaryOpen] = useState(false)
  const [saveFavOpen, setSaveFavOpen] = useState(false)
  const [favName, setFavName] = useState('')
  const [favDesc, setFavDesc] = useState('')
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    if (externalSuitFilter && externalSuitFilter !== 'any') {
      setSuitFilter(externalSuitFilter)
      onClearExternalSuitFilter?.()
    }
  }, [externalSuitFilter, onClearExternalSuitFilter])

  function notify(msg: string) {
    setToast(msg)
  }

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 2800)
    return () => clearTimeout(timer)
  }, [toast])

  const cardsById = useMemo(() => new Map(cards.map((c) => [c.id, c])), [cards])

  const allFavorites = useMemo<MealPrepFavoriteDeck[]>(() => {
    const gitFavs = pool?.favorite_decks || []
    const customFavs = (deckState.customFavorites || []).map((f) => ({ ...f, isCustom: true }))
    return [...gitFavs, ...customFavs]
  }, [pool, deckState.customFavorites])

  const currentFavorite = useMemo(
    () => allFavorites.find((f) => f.id === deckState.loadedFavoriteId) || null,
    [allFavorites, deckState.loadedFavoriteId],
  )

  const summary = useMemo(
    () => summarizeDeckIngredients(deckState.slots, cardsById, aliases),
    [deckState.slots, cardsById, aliases],
  )

  const dealtCardIds = useMemo(
    () => new Set(deckState.slots.map((s) => s.cardId).filter((id): id is string => Boolean(id))),
    [deckState.slots],
  )

  const filteredPool = useMemo(() => {
    return cards.filter((c) => {
      if (suitFilter !== 'all' && c.suit !== suitFilter) return false
      if (kindFilter !== 'all' && c.kind !== kindFilter) return false
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim()
        const inTitle =
          c.title.toLowerCase().includes(q) ||
          c.hebrewTitle.toLowerCase().includes(q) ||
          c.prepNote.toLowerCase().includes(q)
        if (!inTitle) return false
      }
      return true
    })
  }, [cards, suitFilter, kindFilter, searchQuery])

  // Deck Manipulation Handlers
  function handleSelectSlot(idx: number) {
    if (activeSlotIdx === idx) {
      setActiveSlotIdx(null)
      return
    }
    setActiveSlotIdx(idx)
    const slot = deckState.slots[idx]
    if (slot && slot.expectedSuit !== 'any') {
      setSuitFilter(slot.expectedSuit)
    } else {
      setSuitFilter('all')
    }
  }

  function handleClearSlot(idx: number, e: React.MouseEvent) {
    e.stopPropagation()
    onUpdateDeckState((prev) => ({
      ...prev,
      isModifiedFromFavorite: prev.loadedFavoriteId ? true : prev.isModifiedFromFavorite,
      slots: prev.slots.map((s, i) => (i === idx ? { ...s, cardId: null } : s)),
    }))
    if (activeSlotIdx === idx) setActiveSlotIdx(null)
  }

  function handleAddExtraSlot() {
    const newIdx = deckState.slots.length
    onUpdateDeckState((prev) => ({
      ...prev,
      isModifiedFromFavorite: prev.loadedFavoriteId ? true : prev.isModifiedFromFavorite,
      slots: [...prev.slots, { uid: makeSlotUid('extra'), expectedSuit: 'any', cardId: null }],
    }))
    setActiveSlotIdx(newIdx)
    setSuitFilter('all')
  }

  function handleRemoveExtraSlot(idx: number, e: React.MouseEvent) {
    e.stopPropagation()
    onUpdateDeckState((prev) => ({
      ...prev,
      isModifiedFromFavorite: prev.loadedFavoriteId ? true : prev.isModifiedFromFavorite,
      slots: prev.slots.filter((_, i) => i !== idx),
    }))
    if (activeSlotIdx === idx) setActiveSlotIdx(null)
  }

  function handleDealCardFromPool(card: ResolvedMealPrepCard) {
    if (activeSlotIdx !== null && deckState.slots[activeSlotIdx]) {
      const prevCardId = deckState.slots[activeSlotIdx].cardId
      const prevCard = prevCardId ? cardsById.get(prevCardId) : null
      const targetSlot = activeSlotIdx
      onUpdateDeckState((prev) => ({
        ...prev,
        isModifiedFromFavorite: prev.loadedFavoriteId ? true : prev.isModifiedFromFavorite,
        slots: prev.slots.map((s, i) => (i === targetSlot ? { ...s, cardId: card.id } : s)),
      }))
      setActiveSlotIdx(null)
      notify(
        prevCard
          ? `Swapped “${prevCard.title}” → “${card.title}”`
          : `Dealt “${card.title}” into Slot ${targetSlot + 1}`,
      )
      return
    }

    // Auto-find matching empty suit slot -> empty wildcard -> any empty -> append extra slot
    let targetIdx = deckState.slots.findIndex((s) => !s.cardId && s.expectedSuit === card.suit)
    if (targetIdx === -1) {
      targetIdx = deckState.slots.findIndex((s) => !s.cardId && s.expectedSuit === 'any')
    }
    if (targetIdx === -1) {
      targetIdx = deckState.slots.findIndex((s) => !s.cardId)
    }

    if (targetIdx !== -1) {
      onUpdateDeckState((prev) => ({
        ...prev,
        isModifiedFromFavorite: prev.loadedFavoriteId ? true : prev.isModifiedFromFavorite,
        slots: prev.slots.map((s, i) => (i === targetIdx ? { ...s, cardId: card.id } : s)),
      }))
      notify(`Dealt “${card.title}” into Slot ${targetIdx + 1}`)
    } else {
      onUpdateDeckState((prev) => ({
        ...prev,
        isModifiedFromFavorite: prev.loadedFavoriteId ? true : prev.isModifiedFromFavorite,
        slots: [...prev.slots, { uid: makeSlotUid('extra'), expectedSuit: 'any', cardId: card.id }],
      }))
      notify(`Added extra card slot for “${card.title}”`)
    }
  }

  function handleShuffleSingleSlot(idx: number, e: React.MouseEvent) {
    e.stopPropagation()
    const slot = deckState.slots[idx]
    if (!slot || cards.length === 0) return

    const usedIds = new Set(deckState.slots.map((s) => s.cardId).filter(Boolean))
    let candidates = cards.filter(
      (c) => (slot.expectedSuit === 'any' || c.suit === slot.expectedSuit) && !usedIds.has(c.id),
    )
    if (candidates.length === 0) {
      candidates = cards.filter(
        (c) => (slot.expectedSuit === 'any' || c.suit === slot.expectedSuit) && c.id !== slot.cardId,
      )
    }
    if (candidates.length === 0) {
      candidates = cards.filter((c) => slot.expectedSuit === 'any' || c.suit === slot.expectedSuit)
    }
    if (candidates.length === 0) return

    const pick = candidates[Math.floor(Math.random() * candidates.length)]
    onUpdateDeckState((prev) => ({
      ...prev,
      isModifiedFromFavorite: prev.loadedFavoriteId ? true : prev.isModifiedFromFavorite,
      slots: prev.slots.map((s, i) => (i === idx ? { ...s, cardId: pick.id } : s)),
    }))
    notify(`🎲 Dealt “${pick.title}”`)
  }

  function handleShuffleDeck() {
    if (cards.length === 0) return
    const emptyIndices = deckState.slots
      .map((s, i) => (s.cardId ? -1 : i))
      .filter((i) => i !== -1)
    const targetIndices =
      emptyIndices.length > 0 ? emptyIndices : deckState.slots.map((_, i) => i)

    const usedIds = new Set<string>(
      emptyIndices.length > 0
        ? deckState.slots.map((s) => s.cardId).filter((id): id is string => Boolean(id))
        : [],
    )

    const nextSlots: DeckSlot[] = deckState.slots.map((s) => ({ ...s }))
    for (const idx of targetIndices) {
      const slot = nextSlots[idx]
      let candidates = cards.filter(
        (c) => (slot.expectedSuit === 'any' || c.suit === slot.expectedSuit) && !usedIds.has(c.id),
      )
      if (candidates.length === 0) {
        candidates = cards.filter(
          (c) => slot.expectedSuit === 'any' || c.suit === slot.expectedSuit,
        )
      }
      if (candidates.length > 0) {
        const pick = candidates[Math.floor(Math.random() * candidates.length)]
        slot.cardId = pick.id
        usedIds.add(pick.id)
      }
    }

    onUpdateDeckState((prev) => ({
      ...prev,
      isModifiedFromFavorite: prev.loadedFavoriteId ? true : prev.isModifiedFromFavorite,
      slots: nextSlots,
    }))
    setActiveSlotIdx(null)
    notify(
      emptyIndices.length > 0
        ? `🎲 Dealt random cards into ${emptyIndices.length} empty slots`
        : '🎲 Shuffled a fresh random hand!',
    )
  }

  function handleResetBoard() {
    const defaultSuits = pool?.default_hand_slots || [
      'protein',
      'protein',
      'carb',
      'carb',
      'veggie',
      'veggie',
    ]
    onUpdateDeckState((prev) => ({
      ...prev,
      slots: createDefaultSlots(defaultSuits),
      loadedFavoriteId: null,
      isModifiedFromFavorite: false,
    }))
    setActiveSlotIdx(null)
  }

  function handleLoadFavorite(fav: MealPrepFavoriteDeck) {
    onUpdateDeckState((prev) => ({
      ...prev,
      slots: fav.slots.map((s, idx) => ({
        uid: makeSlotUid(`fav-${idx}`),
        expectedSuit: s.expected_suit,
        cardId: s.card_id,
      })),
      loadedFavoriteId: fav.id,
      isModifiedFromFavorite: false,
    }))
    setActiveSlotIdx(null)
    notify(`⭐ Dealt working copy of “${fav.name}”`)
  }

  function handleSaveFavorite(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = favName.trim()
    if (!trimmed) return

    const newFav: MealPrepFavoriteDeck = {
      id: `custom-fav-${Date.now()}`,
      name: trimmed,
      description: favDesc.trim() || 'Saved weekly deck',
      isCustom: true,
      slots: deckState.slots.map((s) => ({
        expected_suit: s.expectedSuit,
        card_id: s.cardId,
      })),
    }

    onUpdateDeckState((prev) => ({
      ...prev,
      customFavorites: [...prev.customFavorites, newFav],
      loadedFavoriteId: newFav.id,
      isModifiedFromFavorite: false,
    }))
    setFavName('')
    setFavDesc('')
    setSaveFavOpen(false)
    notify(`⭐ Saved “${newFav.name}” to Favorite Decks`)
  }

  function handleDeleteCustomFavorite(favId: string, e: React.MouseEvent) {
    e.stopPropagation()
    onUpdateDeckState((prev) => ({
      ...prev,
      customFavorites: prev.customFavorites.filter((f) => f.id !== favId),
      loadedFavoriteId: prev.loadedFavoriteId === favId ? null : prev.loadedFavoriteId,
      isModifiedFromFavorite: prev.loadedFavoriteId === favId ? false : prev.isModifiedFromFavorite,
    }))
  }

  const filledCount = summary.activeCards.length
  const hasEmptySlots = deckState.slots.some((s) => !s.cardId)
  const activeSwapSlot = activeSlotIdx !== null ? deckState.slots[activeSlotIdx] : null
  const activeSwapCard = activeSwapSlot?.cardId ? cardsById.get(activeSwapSlot.cardId) : null

  return (
    <div dir="ltr" className="relative min-h-dvh w-full overflow-x-clip">
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col gap-7 px-4 pt-6 pb-12 animate-in fade-in duration-300 sm:px-6 sm:pt-9 lg:gap-8 lg:px-10 lg:py-11">
        {/* Editorial Hero Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex min-w-0 flex-col items-start gap-2 text-left">
            <span className="text-[11px] font-bold tracking-[0.18em] text-primary uppercase">
              Weekly Deck Builder
            </span>
            <h1 className="font-serif text-[36px] leading-[1.04] font-bold tracking-tight text-rust sm:text-5xl">
              Meal Prep Deck.
            </h1>
            <WavyUnderline className="mt-0.5" />
            <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Deal your weekly hand of proteins, carbs, sides, and soups—load a favorite loadout,
              swap any card freely, and get one merged English shopping checklist.
            </p>
          </div>

          <Button
            onClick={() => setSummaryOpen(true)}
            disabled={filledCount === 0}
            className="h-11 w-full justify-center rounded-2xl bg-rust px-4 text-xs font-semibold text-cream shadow-sm hover:bg-rust/90 disabled:opacity-45 sm:w-auto sm:px-5 sm:text-sm"
          >
            <ClipboardList className="size-4 shrink-0" />
            <span className="truncate">Deck Summary &amp; Ingredients</span>
            {summary.shared.length > 0 && (
              <span className="ml-1 shrink-0 rounded-full bg-cream/20 px-2 py-0.5 text-xs font-bold">
                {summary.shared.length} shared
              </span>
            )}
          </Button>
        </div>

        {/* 1. Favorite Decks Shelf */}
        <section
          aria-labelledby="fav-decks-heading"
          className="rounded-3xl border border-border/90 bg-card/90 p-4 shadow-[0_2px_4px_rgba(45,30,24,0.04),0_12px_28px_-18px_rgba(45,30,24,0.18)] sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
            <div className="flex items-center gap-2.5">
              <span className="flex size-7 items-center justify-center rounded-lg border border-[#dcc098] bg-[#fbf2e4] text-[#784b14]">
                <Star className="size-4 fill-[#d7a773] text-[#784b14]" />
              </span>
              <div>
                <h2 id="fav-decks-heading" className="font-serif text-lg font-bold text-rust sm:text-xl">
                  Favorite Decks
                </h2>
              </div>
              <span className="hidden text-xs text-muted-foreground md:inline">
                — Loading deals a working copy so swapping cards won&apos;t overwrite your saved deck
              </span>
            </div>

            <Button
              variant="outline"
              size="sm"
              disabled={filledCount === 0}
              onClick={() => setSaveFavOpen(true)}
              className="rounded-xl border-moss-deep/70 bg-background/80 text-xs font-semibold text-moss-ink hover:bg-secondary"
            >
              <BookmarkPlus className="size-3.5" />
              Save Current Hand
            </Button>
          </div>

          <div className="flex items-stretch gap-3 overflow-x-auto pb-1">
            {allFavorites.map((fav) => {
              const isLoaded = deckState.loadedFavoriteId === fav.id
              const previewEmojis = fav.slots
                .map((s) => (s.card_id ? cardsById.get(s.card_id)?.emoji : null))
                .filter(Boolean)

              return (
                <div
                  key={fav.id}
                  onClick={() => handleLoadFavorite(fav)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      handleLoadFavorite(fav)
                    }
                  }}
                  className={cn(
                    'group relative flex min-w-[230px] max-w-[280px] shrink-0 cursor-pointer flex-col justify-between rounded-2xl border p-3.5 text-left transition-all hover:-translate-y-0.5',
                    isLoaded
                      ? 'border-primary bg-[#faeae5]/70 shadow-xs ring-1 ring-primary/30'
                      : 'border-border bg-background/70 hover:border-moss-deep hover:bg-background',
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-serif text-base font-bold text-rust">
                        {fav.name}
                      </span>
                      <div className="flex items-center gap-1">
                        <span
                          className={cn(
                            'rounded-full px-2 py-0.5 text-xs font-semibold',
                            isLoaded
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-secondary text-moss-ink',
                          )}
                        >
                          {isLoaded ? 'Dealt' : 'Deal'}
                        </span>
                        {fav.isCustom && (
                          <button
                            type="button"
                            onClick={(e) => handleDeleteCustomFavorite(fav.id, e)}
                            aria-label={`Delete ${fav.name}`}
                            className="flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                      {fav.description}
                    </p>
                  </div>

                  <div className="mt-2.5 flex items-center gap-1 pt-2 border-t border-dashed border-border/80 text-sm">
                    {previewEmojis.map((em, i) => (
                      <span
                        key={i}
                        className="flex size-6 items-center justify-center rounded-md bg-card ring-1 ring-black/5 text-xs"
                      >
                        {em}
                      </span>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>

          {currentFavorite && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-border pt-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-2 text-muted-foreground">
                <span>
                  Active loadout: <strong className="text-foreground">{currentFavorite.name}</strong>
                </span>
                {deckState.isModifiedFromFavorite ? (
                  <span className="rounded-full border border-[#dcc098] bg-[#fbf2e4] px-2.5 py-0.5 font-semibold text-[#784b14]">
                    Working copy edited • Saved favorite untouched
                  </span>
                ) : (
                  <span className="rounded-full border border-[#b3cbbd] bg-[#edf4ef] px-2.5 py-0.5 font-semibold text-[#294536]">
                    Exact favorite match
                  </span>
                )}
              </div>
              {deckState.isModifiedFromFavorite && (
                <button
                  type="button"
                  onClick={() => handleLoadFavorite(currentFavorite)}
                  className="font-semibold text-primary hover:underline"
                >
                  Restore original “{currentFavorite.name}”
                </button>
              )}
            </div>
          )}
        </section>

        {/* 2. This Week's Hand — Active Trading-Card Slots */}
        <section
          aria-labelledby="active-hand-heading"
          className="rounded-3xl border border-moss-deep/60 bg-[#efe7de]/75 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_12px_30px_-20px_rgba(45,30,24,0.22)] sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
            <div>
              <div className="flex items-center gap-2.5">
                <h2 id="active-hand-heading" className="font-serif text-xl font-bold text-rust sm:text-2xl">
                  This Week&apos;s Hand
                </h2>
                <span className="rounded-full border border-moss-deep/60 bg-card px-2.5 py-0.5 text-xs font-bold text-moss-ink tabular-nums">
                  {filledCount} / {deckState.slots.length} cards
                </span>
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
                Tap an empty slot to fill it, tap any dealt card to <strong>swap</strong> it, or roll 🎲 for ideas.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleShuffleDeck}
                disabled={cards.length === 0}
                className="rounded-xl border-moss-deep/70 bg-card text-xs font-semibold text-moss-ink hover:bg-secondary"
              >
                <Dices className="size-4 text-primary" />
                {hasEmptySlots ? 'Deal Empty Slots' : 'Shuffle All'}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleResetBoard}
                className="rounded-xl text-xs text-muted-foreground hover:bg-card/80 hover:text-rust"
              >
                <RotateCcw className="size-3.5" />
                Clear Table
              </Button>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-54 animate-pulse rounded-2xl border border-border bg-card/60"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
              {deckState.slots.map((slot, idx) => {
                const suitPalette = SUIT_PALETTES[slot.expectedSuit] || SUIT_PALETTES.any
                const dealtCard = slot.cardId ? cardsById.get(slot.cardId) : null
                const isSelected = activeSlotIdx === idx

                if (!dealtCard) {
                  return (
                    <div
                      key={slot.uid}
                      onClick={() => handleSelectSlot(idx)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          handleSelectSlot(idx)
                        }
                      }}
                      style={{
                        borderColor: isSelected ? '#c96148' : suitPalette.border,
                        backgroundColor: isSelected ? '#faeae5' : `${suitPalette.wash}99`,
                      }}
                      className={cn(
                        'group relative flex min-h-[224px] cursor-pointer flex-col justify-between rounded-2xl border-2 border-dashed p-3 text-left transition-all hover:-translate-y-0.5 hover:bg-card/90',
                        isSelected && 'ring-4 ring-primary/20 shadow-md',
                      )}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span
                          style={{
                            backgroundColor: suitPalette.badgeBg,
                            borderColor: suitPalette.border,
                            color: suitPalette.ink,
                          }}
                          className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-bold"
                        >
                          <span>{suitPalette.pip}</span>
                          <span className="truncate">{suitPalette.singular.split(' ')[0]}</span>
                        </span>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={(e) => handleShuffleSingleSlot(idx, e)}
                            title={`Deal random ${suitPalette.singular}`}
                            aria-label={`Deal random ${suitPalette.singular}`}
                            className="flex size-6 items-center justify-center rounded-lg border border-border bg-card text-xs shadow-2xs transition-transform hover:scale-105 active:scale-95"
                          >
                            🎲
                          </button>
                          {idx >= 6 && (
                            <button
                              type="button"
                              onClick={(e) => handleRemoveExtraSlot(idx, e)}
                              title="Remove extra slot"
                              aria-label="Remove extra slot"
                              className="flex size-6 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground hover:text-destructive"
                            >
                              <X className="size-3" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="my-auto flex flex-col items-center justify-center py-4 text-center">
                        <span className="text-3xl opacity-45 transition-transform group-hover:scale-110">
                          {suitPalette.pip}
                        </span>
                        <span
                          className={cn(
                            'mt-2 text-xs font-semibold',
                            isSelected ? 'text-rust' : 'text-muted-foreground',
                          )}
                        >
                          {isSelected ? 'Pick a card below…' : `Pick ${suitPalette.singular}`}
                        </span>
                      </div>

                      <div className="text-center text-[11px] font-medium tracking-wider text-muted-foreground/80 uppercase">
                        Slot {idx + 1}
                      </div>
                    </div>
                  )
                }

                const cardSuit = SUIT_PALETTES[dealtCard.suit] || SUIT_PALETTES.any
                return (
                  <div
                    key={slot.uid}
                    onClick={() => handleSelectSlot(idx)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        handleSelectSlot(idx)
                      }
                    }}
                    style={{
                      borderColor: isSelected ? '#c96148' : cardSuit.border,
                    }}
                    className={cn(
                      'group relative flex min-h-[224px] cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border-2 bg-card text-left shadow-[0_3px_8px_rgba(45,30,24,0.06),0_14px_26px_-18px_rgba(45,30,24,0.28)] transition-all duration-200 hover:-translate-y-1',
                      isSelected && 'ring-4 ring-primary/25 shadow-lg',
                    )}
                  >
                    {/* Top Suit Ribbon */}
                    <div className="h-1.5 w-full" style={{ backgroundColor: cardSuit.stripe }} />

                    <div className="flex flex-1 flex-col justify-between p-2.5">
                      {/* Card Header Pips & Controls */}
                      <div className="flex items-center justify-between gap-1">
                        <span
                          style={{
                            backgroundColor: cardSuit.badgeBg,
                            borderColor: cardSuit.border,
                            color: cardSuit.ink,
                          }}
                          className="inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] font-bold"
                        >
                          <span>{cardSuit.pip}</span>
                          <span>{cardSuit.singular.split(' ')[0]}</span>
                        </span>

                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            onClick={(e) => handleShuffleSingleSlot(idx, e)}
                            title="Re-roll this slot"
                            aria-label="Re-roll this slot"
                            className="flex size-6 items-center justify-center rounded-md text-xs hover:bg-muted"
                          >
                            🎲
                          </button>
                          <button
                            type="button"
                            onClick={(e) => handleClearSlot(idx, e)}
                            title="Remove card from slot"
                            aria-label="Remove card from slot"
                            className="flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                          >
                            <X className="size-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Framed Trading-Card Artwork / Photo */}
                      <div
                        style={{
                          backgroundColor: cardSuit.wash,
                          borderColor: `${cardSuit.border}88`,
                        }}
                        className="relative my-2 flex h-23 w-full items-center justify-center overflow-hidden rounded-xl border"
                      >
                        {dealtCard.images[0] ? (
                          <>
                            <img
                              src={dealtCard.images[0]}
                              alt=""
                              loading="lazy"
                              className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            <span className="absolute bottom-1.5 left-1.5 flex size-6 items-center justify-center rounded-lg bg-card/90 text-sm shadow-xs">
                              {dealtCard.emoji}
                            </span>
                          </>
                        ) : (
                          <span className="text-4xl drop-shadow-2xs transition-transform duration-200 group-hover:scale-110">
                            {dealtCard.emoji}
                          </span>
                        )}
                      </div>

                      {/* Card Title */}
                      <div className="px-0.5">
                        <h3
                          dir="auto"
                          className="line-clamp-2 font-serif text-sm leading-snug font-bold text-rust"
                        >
                          {dealtCard.title}
                        </h3>
                      </div>

                      {/* Card Footer */}
                      <div className="mt-2 flex items-center justify-between gap-1 border-t border-dashed border-border pt-1.5 text-xs">
                        {dealtCard.kind === 'recipe' ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              onOpenRecipe(dealtCard.sourcePath)
                            }}
                            className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                          >
                            <BookOpen className="size-3" />
                            <span>Recipe</span>
                          </button>
                        ) : (
                          <span className="font-medium text-muted-foreground">⚡ Staple</span>
                        )}

                        <span
                          className={cn(
                            'text-[11px] font-semibold',
                            isSelected ? 'text-primary' : 'text-muted-foreground',
                          )}
                        >
                          {isSelected ? 'Swapping…' : `${dealtCard.ingredientCount} ing.`}
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })}

              {/* Add Wildcard Extra Slot Card */}
              <button
                type="button"
                onClick={handleAddExtraSlot}
                className="flex min-h-[224px] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-moss-deep/65 bg-card/45 p-3 text-center text-moss-ink transition-all hover:-translate-y-0.5 hover:border-rust/60 hover:bg-card/85"
              >
                <span className="flex size-10 items-center justify-center rounded-full border border-moss-deep/60 bg-card shadow-2xs">
                  <Plus className="size-5 text-rust" />
                </span>
                <span className="font-serif text-sm font-bold text-rust">Add Extra Slot</span>
                <span className="text-xs text-muted-foreground">
                  Soup, one-pot, or extra side
                </span>
              </button>
            </div>
          )}
        </section>

        {/* 3. Bottom Suit Browser (Card Pool) */}
        <section aria-labelledby="card-pool-heading" className="space-y-4">
          {activeSwapSlot && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-primary/45 bg-[#faeae5] px-4 py-3 text-xs sm:text-sm">
              <div className="flex items-center gap-2 text-rust">
                <Sparkles className="size-4 shrink-0 text-primary" />
                <span>
                  {activeSwapCard ? (
                    <>
                      Swapping <strong>“{activeSwapCard.title}”</strong> (Slot{' '}
                      {(activeSlotIdx ?? 0) + 1}) — click any card below to replace it!
                    </>
                  ) : (
                    <>
                      Filling <strong>Slot {(activeSlotIdx ?? 0) + 1}</strong> — click any card below
                      to deal it in!
                    </>
                  )}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveSlotIdx(null)}
                className="font-bold text-rust underline"
              >
                Cancel
              </button>
            </div>
          )}

          {/* Filter Controls Bar */}
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Suit Tabs */}
            <div className="no-scrollbar -mx-4 flex items-center gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
              {(
                [
                  { id: 'all', label: 'All Cards', pip: '🃏' },
                  { id: 'protein', label: 'Proteins', pip: '🥩' },
                  { id: 'carb', label: 'Carbs & Bases', pip: '🍚' },
                  { id: 'veggie', label: 'Veggies & Sides', pip: '🥦' },
                  { id: 'soup', label: 'Soups & One-Pot', pip: '🍲' },
                ] as const
              ).map((tab) => {
                const count =
                  tab.id === 'all' ? cards.length : cards.filter((c) => c.suit === tab.id).length
                const active = suitFilter === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSuitFilter(tab.id)}
                    className={cn(
                      'inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-xs font-semibold transition-all sm:text-sm',
                      active
                        ? 'border-rust bg-rust text-cream shadow-xs'
                        : 'border-moss-deep/65 bg-card text-moss-ink hover:border-moss-deep hover:bg-secondary/70',
                    )}
                  >
                    <span>{tab.pip}</span>
                    <span>{tab.label}</span>
                    <span
                      className={cn(
                        'rounded-full px-1.5 py-0.2 text-xs tabular-nums',
                        active ? 'bg-cream/20 text-cream' : 'bg-secondary text-moss-ink',
                      )}
                    >
                      {count}
                    </span>
                  </button>
                )
              })}
            </div>

            {/* Type Toggle & Search */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-full border border-moss-deep/60 bg-secondary/70 p-0.5 text-xs">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'recipe', label: '📖 Recipes' },
                    { id: 'staple', label: '⚡ Staples' },
                  ] as const
                ).map((k) => (
                  <button
                    key={k.id}
                    type="button"
                    onClick={() => setKindFilter(k.id)}
                    className={cn(
                      'rounded-full px-3 py-1.5 font-semibold transition-colors',
                      kindFilter === k.id
                        ? 'bg-card text-rust shadow-2xs'
                        : 'text-moss-ink/80 hover:text-moss-ink',
                    )}
                  >
                    {k.label}
                  </button>
                ))}
              </div>

              <div className="relative min-w-[190px] flex-1 sm:flex-initial">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  dir="auto"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter cards…"
                  className="h-9 rounded-full border-moss-deep/60 bg-card pl-8 pr-7 text-xs shadow-2xs [&::-webkit-search-cancel-button]:hidden"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear card search"
                    className="absolute top-1/2 right-2 flex size-5 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
                  >
                    <X className="size-3" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Trading Cards Pool Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredPool.map((card) => {
              const suitPalette = SUIT_PALETTES[card.suit]
              const inHand = dealtCardIds.has(card.id)

              return (
                <div
                  key={card.id}
                  onClick={() => handleDealCardFromPool(card)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      handleDealCardFromPool(card)
                    }
                  }}
                  style={{ borderColor: suitPalette.border }}
                  className={cn(
                    'group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border-2 bg-card text-left shadow-[0_2px_4px_rgba(45,30,24,0.04),0_12px_26px_-18px_rgba(45,30,24,0.22)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_8px_18px_rgba(45,30,24,0.08),0_24px_44px_-20px_rgba(45,30,24,0.3)]',
                    inHand && 'ring-2 ring-[#648874]/45',
                  )}
                >
                  <div className="h-1.5 w-full" style={{ backgroundColor: suitPalette.stripe }} />

                  <div className="flex flex-1 flex-col justify-between gap-3 p-3.5">
                    <div className="space-y-2.5">
                      {/* Suit & Kind Header */}
                      <div className="flex items-center justify-between gap-2">
                        <span
                          style={{
                            backgroundColor: suitPalette.badgeBg,
                            borderColor: suitPalette.border,
                            color: suitPalette.ink,
                          }}
                          className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold"
                        >
                          <span>{suitPalette.pip}</span>
                          <span>{suitPalette.label}</span>
                        </span>

                        <span className="rounded-md border border-border bg-background px-2 py-0.5 text-xs font-semibold text-muted-foreground">
                          {card.kind === 'recipe' ? '📖 Recipe' : '⚡ Staple'}
                        </span>
                      </div>

                      {/* Artwork / Photo Window */}
                      <div
                        style={{
                          backgroundColor: suitPalette.wash,
                          borderColor: `${suitPalette.border}88`,
                        }}
                        className="relative flex h-32 w-full items-center justify-center overflow-hidden rounded-xl border"
                      >
                        {card.images[0] ? (
                          <>
                            <img
                              src={card.images[0]}
                              alt=""
                              loading="lazy"
                              className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            <span className="absolute bottom-2 left-2 flex size-7 items-center justify-center rounded-lg bg-card/90 text-base shadow-xs">
                              {card.emoji}
                            </span>
                          </>
                        ) : (
                          <div className="flex flex-col items-center justify-center gap-1">
                            <span className="text-5xl transition-transform duration-200 group-hover:scale-110">
                              {card.emoji}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Titles & Note */}
                      <div>
                        <h3
                          dir="auto"
                          className="font-serif text-lg leading-snug font-bold text-rust transition-colors group-hover:text-primary"
                        >
                          {card.title}
                        </h3>
                        {card.hebrewTitle && (
                          <p dir="auto" className="mt-0.5 text-xs text-muted-foreground">
                            {card.hebrewTitle}
                          </p>
                        )}
                        <p className="mt-1 text-xs text-muted-foreground/85">{card.prepNote}</p>
                      </div>
                    </div>

                    {/* Card Footer */}
                    <div className="flex items-center justify-between border-t border-dashed border-border pt-2.5 text-xs">
                      {card.kind === 'recipe' ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            onOpenRecipe(card.sourcePath)
                          }}
                          className="inline-flex items-center gap-1 font-semibold text-moss-ink hover:text-primary hover:underline"
                        >
                          <BookOpen className="size-3.5" />
                          <span>View Recipe</span>
                        </button>
                      ) : (
                        <span className="text-muted-foreground">
                          {card.ingredientCount} {card.ingredientCount === 1 ? 'ingredient' : 'ingredients'}
                        </span>
                      )}

                      <span
                        style={{ color: inHand ? '#294536' : suitPalette.ink }}
                        className="font-bold"
                      >
                        {activeSwapSlot
                          ? 'Swap Into Slot →'
                          : inHand
                            ? '✓ In Hand (+1)'
                            : '+ Deal Card'}
                      </span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      </div>

      {/* Save Current Hand as Favorite Modal */}
      {saveFavOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSaveFavOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#231612]/55 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleSaveFavorite}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-3xl border border-border bg-card p-5 text-left shadow-2xl sm:p-6"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-bold text-rust">Save Favorite Deck</h3>
              <button
                type="button"
                onClick={() => setSaveFavOpen(false)}
                className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
              >
                <X className="size-4" />
              </button>
            </div>
            <p className="text-xs text-muted-foreground">
              Saves your current {filledCount}-card hand in this browser so you can deal it anytime and swap individual cards each week.
            </p>
            <div className="space-y-3">
              <div>
                <label htmlFor="fav-deck-name" className="text-xs font-semibold text-foreground">
                  Deck Name
                </label>
                <Input
                  id="fav-deck-name"
                  required
                  autoFocus
                  value={favName}
                  onChange={(e) => setFavName(e.target.value)}
                  placeholder="e.g. Quick Schnitzel & Pasta Week"
                  className="mt-1 bg-background"
                />
              </div>
              <div>
                <label htmlFor="fav-deck-desc" className="text-xs font-semibold text-foreground">
                  Short Note (optional)
                </label>
                <Input
                  id="fav-deck-desc"
                  value={favDesc}
                  onChange={(e) => setFavDesc(e.target.value)}
                  placeholder="e.g. Easy Sunday prep under 1 hour"
                  className="mt-1 bg-background"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <Button type="button" variant="outline" onClick={() => setSaveFavOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-rust text-cream hover:bg-rust/90">
                Save Favorite
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Merged English Ingredients Summary Modal */}
      <DeckSummaryModal
        open={summaryOpen}
        onClose={() => setSummaryOpen(false)}
        summary={summary}
        checkedIngredients={deckState.checkedIngredients}
        onToggleIngredient={(key) =>
          onUpdateDeckState((prev) => ({
            ...prev,
            checkedIngredients: {
              ...prev.checkedIngredients,
              [key]: !prev.checkedIngredients[key],
            },
          }))
        }
        onResetChecked={() =>
          onUpdateDeckState((prev) => ({
            ...prev,
            checkedIngredients: {},
          }))
        }
      />

      {/* Toast Feedback */}
      {toast && (
        <div className="fixed right-4 bottom-4 z-40 rounded-2xl border border-rust/30 bg-rust px-4 py-2.5 text-xs font-semibold text-cream shadow-lg animate-in fade-in slide-in-from-bottom-2 duration-200 sm:text-sm">
          {toast}
        </div>
      )}
    </div>
  )
}
