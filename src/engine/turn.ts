import type { BattleState, EnemyState, PlayerState, ActiveEffect } from '../types/game'

// ─── KONIEC TURY GRACZA ──────────────────────────────────────────────────────

export function processTurnEnd(state: BattleState): BattleState {
  let newState = { ...state, log: [] }

  // 1. Aktywuj opóźnione Słowo jeśli istnieje
  if (newState.pendingDelayedWord) {
    newState.log.push(`Opóźnione Słowo ${newState.pendingDelayedWord.type} aktywowane.`)
    newState = { ...newState, pendingDelayedWord: undefined }
  }

  // 2. Tick efektów na wrogach (Trucizna, Mróz)
  newState = {
    ...newState,
    enemies: newState.enemies.map(enemy => tickEnemyEffects(enemy, newState)),
  }

  // 3. Usuń martwych wrogów
  newState = { ...newState, enemies: newState.enemies.filter(e => e.hp > 0) }

  // 4. Counter wrogów -1 i atak gdy =0
  newState = processEnemyCounters(newState)

  // 5. Reset bloku gracza (nie Twardego)
  newState = {
    ...newState,
    player: { ...newState.player, block: 0 },
  }

  // 6. Porzuć niezagrane Słowa (ZAPOMINANIE)
  const forgottenThisTurn = newState.wordHand
  if (forgottenThisTurn.length > 0) {
    newState.log.push(
      `Zapominasz ${forgottenThisTurn.length} Słów: ${forgottenThisTurn.map(w => w.name).join(', ')}.`
    )
    newState = {
      ...newState,
      forgottenWords: [...newState.forgottenWords, ...forgottenThisTurn],
      wordHand: [],
    }
  }

  // 7. Porzuć niezagrane karty do discard
  newState = {
    ...newState,
    discardPile: [...newState.discardPile, ...newState.hand],
    hand: [],
  }

  // 8. Dobierz nowe karty
  newState = drawCards(newState, 4)

  // 9. Dobierz nowe Słowa
  newState = drawWords(newState, 2)

  // 10. Reset akcji
  newState = {
    ...newState,
    actionsRemaining: newState.maxActions,
    turn: newState.turn + 1,
  }

  newState.log.push(`--- Tura ${newState.turn} ---`)

  return newState
}

// ─── TICK EFEKTÓW WROGA ──────────────────────────────────────────────────────

function tickEnemyEffects(enemy: EnemyState, state: BattleState): EnemyState {
  let hp = enemy.hp
  const newEffects: ActiveEffect[] = []

  for (const ae of enemy.activeEffects) {
    if (ae.keyword.type === 'poison') {
      // Trucizna zadaje stacks dmg i spada o 1
      hp = Math.max(0, hp - ae.stacks)
      if (ae.stacks > 1) newEffects.push({ ...ae, stacks: ae.stacks - 1 })
      // stacks = 1 → znika
    } else if (ae.keyword.type === 'frost') {
      const kw = ae.keyword
      if (kw.type === 'frost' && kw.deep) {
        // Głęboki mróz nie spada automatycznie
        hp = Math.max(0, hp - ae.stacks)
        newEffects.push(ae)
      } else {
        // Zwykły mróz: zadaje dmg i spada
        hp = Math.max(0, hp - ae.stacks)
        if (ae.stacks > 1) newEffects.push({ ...ae, stacks: ae.stacks - 1 })
      }
    } else if (ae.keyword.type === 'weaken') {
      const kw = ae.keyword
      if (kw.type === 'weaken' && kw.permanent) {
        newEffects.push(ae) // trwałe — zostaje
      }
      // jednorazowe — znika po użyciu (obsługiwane przy ataku wroga)
    } else {
      newEffects.push(ae)
    }
  }

  return { ...enemy, hp, activeEffects: newEffects }
}

// ─── COUNTERY WROGÓW I ATAK ──────────────────────────────────────────────────

function processEnemyCounters(state: BattleState): BattleState {
  let newState = { ...state }

  newState = {
    ...newState,
    enemies: newState.enemies.map(enemy => {
      // Spowalnianie przez Mróz
      const frostEffect = enemy.activeEffects.find(ae => ae.keyword.type === 'frost')
      const frostSlowdown = frostEffect ? Math.floor(frostEffect.stacks / 2) : 0
      const effectiveDecrement = Math.max(0, 1 - frostSlowdown)

      const newCounter = enemy.counter - effectiveDecrement
      return { ...enemy, counter: Math.max(0, newCounter) }
    }),
  }

  // Wrogowie z counter=0 atakują
  for (const enemy of newState.enemies) {
    if (enemy.counter <= 0) {
      newState = enemyAttack(newState, enemy)
      // Reset countera
      newState = {
        ...newState,
        enemies: newState.enemies.map(e =>
          e.id === enemy.id ? { ...e, counter: e.counterMax } : e
        ),
      }
    }
  }

  return newState
}

// ─── ATAK WROGA ──────────────────────────────────────────────────────────────

function enemyAttack(state: BattleState, enemy: EnemyState): BattleState {
  let newState = { ...state }
  let damage = enemy.damage

  // Osłabienie wroga
  const weakenEffect = enemy.activeEffects.find(ae => ae.keyword.type === 'weaken')
  if (weakenEffect && weakenEffect.keyword.type === 'weaken') {
    damage = Math.max(0, damage - weakenEffect.keyword.value)
    newState.log.push(`${enemy.name ?? enemy.id} jest osłabiony o ${weakenEffect.keyword.value}.`)
    // Usuń jednorazowe osłabienie
    if (!weakenEffect.keyword.permanent) {
      newState = {
        ...newState,
        enemies: newState.enemies.map(e =>
          e.id === enemy.id
            ? { ...e, activeEffects: e.activeEffects.filter(ae => ae !== weakenEffect) }
            : e
        ),
      }
    }
  }

  // Blok gracza pochłania obrażenia
  const absorbed = Math.min(damage, newState.player.block + newState.player.hardBlock)
  const softAbsorbed = Math.min(damage, newState.player.block)
  const hardAbsorbed = Math.min(damage - softAbsorbed, newState.player.hardBlock)
  const actualDamage = damage - absorbed

  newState = {
    ...newState,
    player: {
      ...newState.player,
      hp: Math.max(0, newState.player.hp - actualDamage),
      block: Math.max(0, newState.player.block - softAbsorbed),
      hardBlock: Math.max(0, newState.player.hardBlock - hardAbsorbed),
    },
  }

  newState.log.push(
    `${enemy.name ?? enemy.id} atakuje za ${damage} (${actualDamage} po bloku).`
  )

  // Blok z odbicia
  const reflectEffect = newState.player.block > 0
    ? enemy.activeEffects.find(ae => ae.keyword.type === 'block' && (ae.keyword as any).reflect)
    : null
  if (reflectEffect && absorbed > 0) {
    newState = {
      ...newState,
      enemies: newState.enemies.map(e =>
        e.id === enemy.id ? { ...e, hp: Math.max(0, e.hp - 2) } : e
      ),
    }
    newState.log.push(`Odbicie bloku: ${enemy.name ?? enemy.id} otrzymuje 2 obrażenia.`)
  }

  return newState
}

// ─── DOBIERANIE KART ─────────────────────────────────────────────────────────

export function drawCards(state: BattleState, count: number): BattleState {
  let deck = [...state.deck]
  let discard = [...state.discardPile]

  // Potasuj discard jeśli deck pusty
  if (deck.length < count && discard.length > 0) {
    deck = [...deck, ...shuffle(discard)]
    discard = []
  }

  const drawn = deck.slice(0, count)
  return {
    ...state,
    hand: [...state.hand, ...drawn],
    deck: deck.slice(count),
    discardPile: discard,
    log: [...state.log, `Dobierasz ${drawn.length} kart.`],
  }
}

// ─── DOBIERANIE SŁÓW ─────────────────────────────────────────────────────────

export function drawWords(state: BattleState, count: number): BattleState {
  const drawn = state.wordDeck.slice(0, count)
  return {
    ...state,
    wordHand: [...state.wordHand, ...drawn],
    wordDeck: state.wordDeck.slice(count),
    log: [...state.log, `Dobierasz ${drawn.length} Słów.`],
  }
}

// ─── POMOCNICZE ──────────────────────────────────────────────────────────────

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
