import type { BattleState, Card, Word, ResolvedEffect, Keyword } from '../types/game'
import {
  applyKeywordToEffect,
  invertEffect,
  multiplyEffect,
  applyEffectToState,
} from './effects'
import { hiveMindLearn } from './hivemind'

// ─── GŁÓWNA FUNKCJA ZAGRYWANIA ────────────────────────────────────────────────

export function playCardWithWord(
  state: BattleState,
  card: Card,
  word: Word | null,
  wordFirst: boolean,        // true = Słowo→Karta, false = Karta→Słowo
  targetEnemyId?: string
): BattleState {
  let newState = { ...state, log: [...state.log] }

  // Oblicz koszt
  if (newState.actionsRemaining < card.cost) {
    newState.log.push(`Brak akcji by zagrać ${card.name}.`)
    return newState
  }
  newState = { ...newState, actionsRemaining: newState.actionsRemaining - card.cost }

  // Zbuduj efekt bazowy
  let effect: ResolvedEffect = { ...card.baseEffect }

  // Tryb Karta→Słowo: Opóźnione Słowo
  if (word && !wordFirst) {
    newState = { ...newState, pendingDelayedWord: word.keyword }
    newState.log.push(`Opóźnione Słowo: ${word.name} zadziała na początku następnej tury.`)
  }

  // Tryb Słowo→Karta: natychmiastowy efekt
  if (word && wordFirst) {
    // Złamane Zdanie — specjalny przypadek: efekt Słowa x2 ale karta wyczerpana
    if (card.id === 'zlamane-zdanie') {
      effect = applyKeywordToEffect(effect, word.keyword, newState)
      effect = multiplyEffect(effect, 2)
      effect = { ...effect, exhaustCard: true }
    } else {
      effect = applyKeywordToEffect(effect, word.keyword, newState)
    }

    // Słowo Odwrócenia
    if (effect.inverted) {
      effect = invertEffect(effect)
    }

    // Słowo Pustki — potrojenie i exhaust
    if (word.keyword.type === 'void') {
      effect = multiplyEffect(effect, 3)
      effect = { ...effect, exhaustCard: true }
    }
  }

  // Pendingowe Słowo z poprzedniej tury
  if (!word && newState.pendingDelayedWord) {
    effect = applyKeywordToEffect(effect, newState.pendingDelayedWord, newState)
    newState = { ...newState, pendingDelayedWord: undefined }
    newState.log.push(`Opóźnione Słowo aktywowane.`)
  }

  newState.log.push(`Grasz ${card.name}${word ? ` + ${word.name}` : ''}.`)

  // Aplikuj efekt
  newState = applyEffectToState(newState, effect, targetEnemyId)

  // Hive Mind się uczy
  if (!card.baseEffect.silentToHiveMind && !(word?.keyword.type === 'silence')) {
    newState = hiveMindLearn(newState, word?.keyword)
  }

  // Zarządzanie kartą po zagraniu
  if (card.exhaustOnPlay || effect.exhaustCard) {
    newState.log.push(`${card.name} zostaje wyczerpana (znika z runu).`)
    // Karta NIE trafia do discard — usunięta z hand poniżej
  } else {
    newState = { ...newState, discardPile: [...newState.discardPile, card] }
  }
  newState = { ...newState, hand: newState.hand.filter(c => c.id !== card.id) }

  // Słowo znika (zapominanie)
  if (word) {
    newState = { ...newState, wordHand: newState.wordHand.filter(w => w.id !== word.id) }
    // NIE trafia do discard — znika na zawsze
  }

  // Zapis ostatniego efektu (dla pastEcho)
  newState = { ...newState, lastPlayedEffect: effect }

  return newState
}

// ─── DETEKCJA TABU ───────────────────────────────────────────────────────────

export function checkAndApplyTabu(
  state: BattleState,
  word1: import('../types/game').Word,
  word2: import('../types/game').Word
): BattleState {
  let newState = { ...state, log: [...state.log] }
  newState.log.push(`TABU: ${word1.name} + ${word2.name} bez karty!`)

  // Połącz efekty obu Słów jako hybrydę
  const hybridKeywords = [word1.keyword, word2.keyword]
  const hybridEffect: ResolvedEffect = {
    targetType: 'single',
    applyKeywords: hybridKeywords,
  }
  newState = applyEffectToState(newState, hybridEffect, newState.enemies[0]?.id)

  // Znamię Tabu
  newState = { ...newState, tabulaMarks: newState.tabulaMarks + 1 }
  newState.log.push(`Znamię Tabu! Łącznie: ${newState.tabulaMarks}`)

  // Oba Słowa znikają
  newState = {
    ...newState,
    wordHand: newState.wordHand.filter(w => w.id !== word1.id && w.id !== word2.id),
  }

  return newState
}
