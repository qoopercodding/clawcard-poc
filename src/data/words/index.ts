import type { Word } from '../../types/game'

export const slowoPustki: Word = {
  id: 'slowo-pustki',
  name: 'Słowo Pustki',
  keyword: { type: 'void' },
  dialect: 'echoludzie',
  flavorText: 'Nie ma powrotu z Pustki.',
}

export const slowoOdwrocenia: Word = {
  id: 'slowo-odwrocenia',
  name: 'Słowo Odwrócenia',
  keyword: { type: 'invert' },
  dialect: 'gawedziarze',
  flavorText: 'Wszystko co mówisz wraca do ciebie odwrócone.',
}

export const slowoCiszyDoskonalej: Word = {
  id: 'slowo-ciszy-doskonalej',
  name: 'Słowo Ciszy Doskonałej',
  keyword: { type: 'silence' },
  dialect: 'niemowi',
  flavorText: 'Doskonała cisza nie zostawia śladów.',
}

export const slowoImienia: Word = {
  id: 'slowo-imienia',
  name: 'Słowo Imienia',
  keyword: { type: 'name' },
  dialect: 'niemowi',
  flavorText: 'Poznać imię to zyskać władzę.',
}

export const slowoDwochJezykow: Word = {
  id: 'slowo-dwoch-jezykow',
  name: 'Słowo Dwóch Języków',
  keyword: { type: 'doubleWord' },
  dialect: 'gawedziarze',
  flavorText: 'Dwa języki w jednych ustach — dar albo przekleństwo.',
}

export const slowoEchaPrzeszlosci: Word = {
  id: 'slowo-echa-przeszlosci',
  name: 'Słowo Echa Przeszłości',
  keyword: { type: 'pastEcho' },
  dialect: 'echoludzie',
  flavorText: 'Echo nie pyta o pozwolenie.',
}

export const slowoMrozu: Word = {
  id: 'slowo-mrozu',
  name: 'Lodowe Słowo',
  keyword: { type: 'frost', stacks: 3 },
  dialect: 'niemowi',
  flavorText: 'Mróz mówi wolniej niż ogień, ale mówi na zawsze.',
}

export const slowoTrucizny: Word = {
  id: 'slowo-trucizny',
  name: 'Zepsute Słowo',
  keyword: { type: 'poison', stacks: 3 },
  dialect: 'gawedziarze',
  flavorText: 'Słowo raz wypowiedziane nigdy nie jest zdrowe.',
}

export const slowoKrwi: Word = {
  id: 'slowo-krwi',
  name: 'Słowo Krwiopicia',
  keyword: { type: 'lifesteal', value: 4 },
  dialect: 'gawedziarze',
  flavorText: 'Język pobiera dług w krwi.',
}

export const slowoTarczy: Word = {
  id: 'slowo-tarczy',
  name: 'Tarcza Ciszy',
  keyword: { type: 'block', value: 6 },
  dialect: 'niemowi',
  flavorText: 'Cisza jest najtrwalszym murem.',
}
