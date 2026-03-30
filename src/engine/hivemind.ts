import type { BattleState, Keyword } from '../types/game'

const COUNTER_KEYWORDS_MAP: Record<string, number> = {
  lifesteal: 0,
  block: 0,
  frost: 0,
  poison: 0,
  weaken: 0,
  strengthen: 0,
  pierce: 0,
  echo: 0,
  exhaust: 0,
  void: 0,
  invert: 0,
  silence: 0,
  name: 0,
  doubleWord: 0,
  pastEcho: 0,
  pull: 0,
  push: 0,
  root: 0,
  discover: 0,
}

export function hiveMindLearn(
  state: BattleState,
  usedKeyword?: Keyword
): BattleState {
  if (!usedKeyword) return state

  const alreadyKnows = state.hiveMindMemory.some(k => k.type === usedKeyword.type)
  if (alreadyKnows) return state

  return {
    ...state,
    hiveMindMemory: [...state.hiveMindMemory, usedKeyword],
    log: [
      ...state.log,
      `Hive Mind zapamiętuje: ${usedKeyword.type}. Następne komnaty będą odporne.`,
    ],
  }
}

export function getHiveMindAdaptations(state: BattleState): Keyword[] {
  // Zwraca ostatnie 2 zapamiętane keywords — wrogowie w nowych węzłach dostają odporność
  return state.hiveMindMemory.slice(-2)
}
