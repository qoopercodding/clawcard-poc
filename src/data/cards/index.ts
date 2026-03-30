import type { Card } from '../../types/game'

export const szept: Card = {
  id: 'szept',
  name: 'Szept',
  cost: 1,
  type: 'action',
  keywords: [],
  baseEffect: {
    damage: 4,
    targetType: 'single',
    silentToHiveMind: true,
  },
  exhaustOnPlay: false,
  flavorText: 'Pierwsze słowo jest zawsze najcichsze.',
  art: '/cards/szept.png',
  faction: 'niemowi',
}

export const zlamandeZdanie: Card = {
  id: 'zlamane-zdanie',
  name: 'Złamane Zdanie',
  cost: 0,
  type: 'action',
  keywords: [],
  baseEffect: {
    damage: 2,
    targetType: 'single',
  },
  exhaustOnPlay: false,
  flavorText: 'Złamane zdanie mówi więcej niż całe.',
  art: '/cards/zlamane-zdanie.png',
  faction: 'gawedziarze',
}

export const krokMiedzy: Card = {
  id: 'krok-miedzy',
  name: 'Krok Między',
  cost: 1,
  type: 'action',
  keywords: [],
  baseEffect: {
    movePosition: 'back',
    drawWords: 1,
    targetType: 'self',
  },
  exhaustOnPlay: false,
  flavorText: 'Być między słowami to bezpieczniejsze niż być w środku zdania.',
  art: '/cards/krok-miedzy.png',
  faction: 'niemowi',
}

export const wymazanie: Card = {
  id: 'wymazanie',
  name: 'Wymazanie',
  cost: 2,
  type: 'action',
  keywords: [],
  baseEffect: {
    targetType: 'single',
  },
  exhaustOnPlay: false,
  flavorText: 'Język bez słowa jest czystszy.',
  art: '/cards/wymazanie.png',
  faction: 'gawedziarze',
}

export const glosOtchlani: Card = {
  id: 'glos-otchlani',
  name: 'Głos Otchłani',
  cost: 2,
  type: 'action',
  keywords: [],
  baseEffect: {
    damage: 0,
    applyKeywords: [
      { type: 'frost', stacks: 2 },
      { type: 'poison', stacks: 2 },
    ],
    targetType: 'all',
  },
  exhaustOnPlay: false,
  flavorText: 'Otchłań nie zabija. Ona czeka.',
  art: '/cards/glos-otchlani.png',
  faction: 'echoludzie',
}

export const przemilczenie: Card = {
  id: 'przemilczenie',
  name: 'Przemilczenie',
  cost: 1,
  type: 'action',
  keywords: [],
  baseEffect: {
    targetType: 'single',
  },
  exhaustOnPlay: false,
  flavorText: 'Cisza między słowami to też język.',
  art: '/cards/przemilczenie.png',
  faction: 'niemowi',
}

export const rozdarcieJezyka: Card = {
  id: 'rozdarcie-jezyka',
  name: 'Rozdarcie Języka',
  cost: 2,
  type: 'action',
  keywords: [],
  baseEffect: {
    damage: 7,
    targetType: 'single',
  },
  exhaustOnPlay: false,
  flavorText: 'Mówienie prawdy zawsze coś kosztuje.',
  art: '/cards/rozdarcie-jezyka.png',
  faction: 'gawedziarze',
}

export const inwokacja: Card = {
  id: 'inwokacja',
  name: 'Inwokacja',
  cost: 3,
  type: 'action',
  keywords: [],
  baseEffect: {
    drawWords: 3,
    targetType: 'self',
  },
  exhaustOnPlay: false,
  flavorText: 'Można przywołać trzy słowa. Jedno zawsze ucieka.',
  art: '/cards/inwokacja.png',
  faction: 'echoludzie',
}
