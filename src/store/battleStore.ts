import { create } from 'zustand'
import type { BattleState, Card, Word } from '../types/game'
import { playCardWithWord, checkAndApplyTabu } from '../engine/battle'
import { processTurnEnd, drawCards, drawWords } from '../engine/turn'
import {
  szept, zlamandeZdanie, krokMiedzy, wymazanie,
  glosOtchlani, przemilczenie, rozdarcieJezyka, inwokacja
} from '../data/cards'
import {
  slowoPustki, slowoOdwrocenia, slowoCiszyDoskonalej,
  slowoImienia, slowoDwochJezykow, slowoEchaPrzeszlosci,
  slowoMrozu, slowoTrucizny, slowoKrwi, slowoTarczy
} from '../data/words'

// ─── STAN STARTOWY ───────────────────────────────────────────────────────────

function createInitialState(): BattleState {
  const startingDeck = [szept, szept, zlamandeZdanie, krokMiedzy, wymazanie, glosOtchlani, przemilczenie]
  const startingWordDeck = [slowoMrozu, slowoTrucizny, slowoTarczy, slowoKrwi, slowoPustki, slowoOdwrocenia, slowoCiszyDoskonalej, slowoImienia]

  const shuffled = shuffle(startingDeck)
  const shuffledWords = shuffle(startingWordDeck)

  const state: BattleState = {
    player: {
      hp: 50,
      maxHp: 50,
      block: 0,
      hardBlock: 0,
      position: 'mid',
      activeEffects: [],
      tabulaMarks: 0,
    },
    enemies: [
      {
        id: 'stroz-ciszy',
        name: 'Strażnik Ciszy',
        hp: 30,
        maxHp: 30,
        block: 0,
        position: 'front',
        counter: 3,
        counterMax: 3,
        activeEffects: [],
        faction: 'niemowi',
        intent: 'attack',
        damage: 8,
        adaptations: [],
      },
    ],
    hand: shuffled.slice(0, 4),
    wordHand: shuffledWords.slice(0, 2),
    deck: shuffled.slice(4),
    wordDeck: shuffledWords.slice(2),
    discardPile: [],
    forgottenWords: [],
    actionsRemaining: 3,
    maxActions: 3,
    tabulaMarks: 0,
    turn: 1,
    lastPlayedEffect: null,
    hiveMindMemory: [],
    log: ['--- Tura 1 ---'],
  }

  return state
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// ─── STORE ───────────────────────────────────────────────────────────────────

interface BattleStore {
  state: BattleState
  selectedCard: Card | null
  selectedWord: Word | null
  wordFirst: boolean          // true = Słowo→Karta, false = Karta→Słowo
  targetEnemyId: string | null
  phase: 'playing' | 'won' | 'lost'

  // Akcje
  selectCard: (card: Card | null) => void
  selectWord: (word: Word | null) => void
  toggleOrder: () => void
  setTarget: (enemyId: string | null) => void
  confirmPlay: () => void
  playTabu: (word2: Word) => void
  endTurn: () => void
  reset: () => void
}

export const useBattleStore = create<BattleStore>((set, get) => ({
  state: createInitialState(),
  selectedCard: null,
  selectedWord: null,
  wordFirst: true,
  targetEnemyId: null,
  phase: 'playing',

  selectCard: (card) => set({ selectedCard: card }),
  selectWord: (word) => set({ selectedWord: word }),
  toggleOrder: () => set(s => ({ wordFirst: !s.wordFirst })),
  setTarget: (enemyId) => set({ targetEnemyId: enemyId }),

  confirmPlay: () => {
    const { state, selectedCard, selectedWord, wordFirst, targetEnemyId } = get()
    if (!selectedCard) return

    const newState = playCardWithWord(
      state,
      selectedCard,
      selectedWord,
      wordFirst,
      targetEnemyId ?? state.enemies[0]?.id
    )

    const phase = newState.player.hp <= 0
      ? 'lost'
      : newState.enemies.length === 0
        ? 'won'
        : 'playing'

    set({ state: newState, selectedCard: null, selectedWord: null, targetEnemyId: null, phase })
  },

  playTabu: (word2) => {
    const { state, selectedWord } = get()
    if (!selectedWord) return

    const newState = checkAndApplyTabu(state, selectedWord, word2)
    const phase = newState.player.hp <= 0 ? 'lost' : newState.enemies.length === 0 ? 'won' : 'playing'
    set({ state: newState, selectedWord: null, phase })
  },

  endTurn: () => {
    const { state } = get()
    const newState = processTurnEnd(state)
    const phase = newState.player.hp <= 0 ? 'lost' : newState.enemies.length === 0 ? 'won' : 'playing'
    set({ state: newState, phase })
  },

  reset: () => set({
    state: createInitialState(),
    selectedCard: null,
    selectedWord: null,
    wordFirst: true,
    targetEnemyId: null,
    phase: 'playing',
  }),
}))
