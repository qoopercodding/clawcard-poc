import type {
  BattleState,
  Card,
  Word,
  Effect,
  ResolvedEffect,
  Keyword,
  ActiveEffect,
  EnemyState,
  PlayerState,
} from '../types/game'

// ─── APLIKOWANIE KEYWORD NA EFEKT ────────────────────────────────────────────

export function applyKeywordToEffect(
  effect: ResolvedEffect,
  keyword: Keyword,
  state: BattleState
): ResolvedEffect {
  switch (keyword.type) {
    case 'lifesteal':
      return { ...effect, applyKeywords: [...(effect.applyKeywords ?? []), keyword] }

    case 'block':
      return { ...effect, applyKeywords: [...(effect.applyKeywords ?? []), keyword] }

    case 'frost':
      return { ...effect, applyKeywords: [...(effect.applyKeywords ?? []), keyword] }

    case 'poison':
      return { ...effect, applyKeywords: [...(effect.applyKeywords ?? []), keyword] }

    case 'weaken':
      return { ...effect, applyKeywords: [...(effect.applyKeywords ?? []), keyword] }

    case 'strengthen':
      return {
        ...effect,
        damage: (effect.damage ?? 0) + keyword.value,
      }

    case 'pierce':
      return { ...effect, applyKeywords: [...(effect.applyKeywords ?? []), keyword] }

    case 'echo':
      return { ...effect, applyKeywords: [...(effect.applyKeywords ?? []), keyword] }

    case 'exhaust':
      return { ...effect, exhaustCard: true }

    case 'void':
      return {
        ...effect,
        multiplier: 3,
        exhaustCard: true,
      }

    case 'invert':
      return { ...effect, inverted: true }

    case 'silence':
      return { ...effect, silentToHiveMind: true }

    case 'pull':
    case 'push':
      return { ...effect, applyKeywords: [...(effect.applyKeywords ?? []), keyword] }

    case 'root':
      return { ...effect, applyKeywords: [...(effect.applyKeywords ?? []), keyword] }

    case 'pastEcho': {
      // Kopiuj efekt z poprzedniej tury
      if (state.lastPlayedEffect) {
        return { ...state.lastPlayedEffect } as ResolvedEffect
      }
      return effect
    }

    default:
      return effect
  }
}

// ─── ODWRÓCENIE EFEKTU ───────────────────────────────────────────────────────

export function invertEffect(effect: ResolvedEffect): ResolvedEffect {
  return {
    ...effect,
    damage: effect.heal,
    heal: effect.damage,
    inverted: false,
  }
}

// ─── MNOŻENIE EFEKTU ─────────────────────────────────────────────────────────

export function multiplyEffect(effect: ResolvedEffect, multiplier: number): ResolvedEffect {
  return {
    ...effect,
    damage: effect.damage ? effect.damage * multiplier : undefined,
    heal: effect.heal ? effect.heal * multiplier : undefined,
  }
}

// ─── APLIKOWANIE EFEKTU NA STAN ──────────────────────────────────────────────

export function applyEffectToState(
  state: BattleState,
  effect: ResolvedEffect,
  targetEnemyId?: string
): BattleState {
  let newState = { ...state, log: [...state.log] }
  const target = targetEnemyId
    ? newState.enemies.find(e => e.id === targetEnemyId)
    : newState.enemies[0]

  const finalDamage = effect.damage
    ? (effect.multiplier ? effect.damage * effect.multiplier : effect.damage)
    : 0

  // Leczenie gracza
  if (effect.heal) {
    const healed = Math.min(effect.heal, newState.player.maxHp - newState.player.hp)
    newState = {
      ...newState,
      player: { ...newState.player, hp: newState.player.hp + healed },
    }
    newState.log.push(`Leczysz się za ${healed} HP.`)
  }

  // Blok dla gracza
  const blockKw = effect.applyKeywords?.find(k => k.type === 'block')
  if (blockKw && blockKw.type === 'block') {
    if (blockKw.hard) {
      newState = {
        ...newState,
        player: { ...newState.player, hardBlock: newState.player.hardBlock + blockKw.value },
      }
    } else {
      newState = {
        ...newState,
        player: { ...newState.player, block: newState.player.block + blockKw.value },
      }
    }
    newState.log.push(`Generujesz ${blockKw.value} Bloku.`)
  }

  // Obrażenia wrogowi
  if (target && finalDamage > 0) {
    const pierceKw = effect.applyKeywords?.find(k => k.type === 'pierce')
    let actualDamage = finalDamage

    if (!pierceKw) {
      const absorbed = Math.min(actualDamage, target.block)
      actualDamage -= absorbed
      newState = {
        ...newState,
        enemies: newState.enemies.map(e =>
          e.id === target.id ? { ...e, block: e.block - absorbed } : e
        ),
      }
    }

    newState = {
      ...newState,
      enemies: newState.enemies.map(e =>
        e.id === target.id ? { ...e, hp: Math.max(0, e.hp - actualDamage) } : e
      ),
    }
    newState.log.push(`Zadajesz ${actualDamage} obrażeń ${target.name ?? target.id}.`)

    // Lifesteal
    const lifestealKw = effect.applyKeywords?.find(k => k.type === 'lifesteal')
    if (lifestealKw && lifestealKw.type === 'lifesteal') {
      const healed = Math.min(actualDamage, newState.player.maxHp - newState.player.hp)
      newState = {
        ...newState,
        player: { ...newState.player, hp: newState.player.hp + healed },
      }
      newState.log.push(`Krwiopicie: leczysz się za ${healed} HP.`)
    }
  }

  // Aplikuj keyword-efekty na wroga (Mróz, Trucizna, etc.)
  if (target && effect.applyKeywords) {
    const stackKeywords = effect.applyKeywords.filter(
      k => k.type === 'frost' || k.type === 'poison' || k.type === 'weaken' || k.type === 'root'
    )
    if (stackKeywords.length > 0) {
      newState = {
        ...newState,
        enemies: newState.enemies.map(e => {
          if (e.id !== target.id) return e
          const newEffects = [...e.activeEffects]
          for (const kw of stackKeywords) {
            const existing = newEffects.find(ae => ae.keyword.type === kw.type)
            if (existing) {
              existing.stacks += 'stacks' in kw ? kw.stacks : 1
            } else {
              newEffects.push({ keyword: kw, stacks: 'stacks' in kw ? kw.stacks : 1 })
            }
            newState.log.push(`Aplikujesz ${kw.type} na ${e.name ?? e.id}.`)
          }
          return { ...e, activeEffects: newEffects }
        }),
      }
    }
  }

  // Dobieranie słów
  if (effect.drawWords && effect.drawWords > 0) {
    const drawn = newState.wordDeck.slice(0, effect.drawWords)
    newState = {
      ...newState,
      wordHand: [...newState.wordHand, ...drawn],
      wordDeck: newState.wordDeck.slice(effect.drawWords),
    }
    newState.log.push(`Dobierasz ${drawn.length} Słów.`)
  }

  // Usuwanie martwych wrogów
  newState = {
    ...newState,
    enemies: newState.enemies.filter(e => e.hp > 0),
  }

  return newState
}
