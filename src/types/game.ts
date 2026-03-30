// CLAWCARD POC — Typy główne
// Ostatni Język — dark fantasy deck builder

export type Faction = 'niemowi' | 'gawedziarze' | 'echoludzie'
export type Dialect = Faction
export type Position = 'front' | 'mid' | 'back'
export type NodeType = 'chamber' | 'corridor' | 'gland' | 'cyst' | 'abyss'

// ─── KEYWORDS ────────────────────────────────────────────────────────────────

export type Keyword =
  | { type: 'lifesteal'; value: number; percent?: boolean }
  | { type: 'block'; value: number; hard?: boolean; reflect?: boolean }
  | { type: 'frost'; stacks: number; deep?: boolean }
  | { type: 'poison'; stacks: number; plague?: boolean }
  | { type: 'echo'; precise?: boolean; count?: number }
  | { type: 'weaken'; value: number; permanent?: boolean }
  | { type: 'strengthen'; value: number; all?: boolean }
  | { type: 'pierce'; rend?: boolean }
  | { type: 'pull'; positions: number }
  | { type: 'push'; positions: number }
  | { type: 'root'; duration: number }
  | { type: 'exhaust' }
  | { type: 'discover' }
  | { type: 'void' }
  | { type: 'invert' }
  | { type: 'silence' }
  | { type: 'name' }
  | { type: 'doubleWord' }
  | { type: 'pastEcho' }

// ─── EFEKTY ──────────────────────────────────────────────────────────────────

export type TargetType = 'single' | 'all' | 'random' | 'self'

export interface Effect {
  damage?: number
  heal?: number
  applyKeywords?: Keyword[]
  drawCards?: number
  drawWords?: number
  movePosition?: Position
  targetType: TargetType
  silentToHiveMind?: boolean
  delayedWord?: Keyword
}

export interface ResolvedEffect extends Effect {
  multiplier?: number
  inverted?: boolean
  exhaustCard?: boolean
}

// ─── KARTY ───────────────────────────────────────────────────────────────────

export interface Card {
  id: string
  name: string
  cost: number
  type: 'action' | 'relic'
  keywords: Keyword[]
  baseEffect: Effect
  exhaustOnPlay: boolean
  flavorText: string
  art: string
  faction: Faction
}

// ─── SŁOWA ───────────────────────────────────────────────────────────────────

export interface Word {
  id: string
  name: string
  keyword: Keyword
  dialect: Dialect
  flavorText: string
}

// ─── AKTYWNE EFEKTY ──────────────────────────────────────────────────────────

export interface ActiveEffect {
  keyword: Keyword
  stacks: number
  duration?: number
}

// ─── STAN GRACZA ─────────────────────────────────────────────────────────────

export interface PlayerState {
  hp: number
  maxHp: number
  block: number
  hardBlock: number
  position: Position
  activeEffects: ActiveEffect[]
  tabulaMarks: number
}

// ─── WRÓG ────────────────────────────────────────────────────────────────────

export type EnemyIntent = 'attack' | 'defend' | 'special' | 'skip'

export interface EnemyState {
  id: string
  name?: string
  hp: number
  maxHp: number
  block: number
  position: Position
  counter: number
  counterMax: number
  activeEffects: ActiveEffect[]
  faction: Faction
  intent: EnemyIntent
  damage: number
  adaptations: Keyword[]
}

// ─── STAN BITWY ──────────────────────────────────────────────────────────────

export interface BattleState {
  player: PlayerState
  enemies: EnemyState[]
  hand: Card[]
  wordHand: Word[]
  deck: Card[]
  wordDeck: Word[]
  discardPile: Card[]
  forgottenWords: Word[]
  actionsRemaining: number
  maxActions: number
  tabulaMarks: number
  turn: number
  lastPlayedEffect: Effect | null
  hiveMindMemory: Keyword[]
  pendingDelayedWord?: Keyword
  log: string[]
}

// ─── MAPA ────────────────────────────────────────────────────────────────────

export type RewardType = 'card' | 'word' | 'heal' | 'relic' | 'collector'

export interface MapNode {
  id: string
  type: NodeType
  visited: boolean
  visitCount: number
  turnsUntilMutation: number
  enemyIds: string[]
  reward: RewardType
  connections: string[]
  revealed: boolean
  adaptations: Keyword[]
}

export interface MapState {
  nodes: Record<string, MapNode>
  currentNodeId: string
  turn: number
  hiveMindMemory: Keyword[]
}

// ─── RUN ─────────────────────────────────────────────────────────────────────

export interface RunState {
  playerDeck: Card[]
  playerWordDeck: Word[]
  relics: Card[]
  gold: number
  maxHp: number
  currentHp: number
  startingFaction: Faction
  map: MapState
  battlesWon: number
  forgottenWordsTotal: Word[]
}
