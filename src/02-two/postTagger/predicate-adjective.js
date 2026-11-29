import guessAdjGender from '../preTagger/compute/3rd-pass/adj-gender.js'
import guessAdjNumber from '../preTagger/compute/3rd-pass/adj-number.js'
import { essere, linking, fillers } from './participle-adjective.js'

// the word after 'to be' is not a second verb - 'sono [contento]', 'è [gonfio]', 'sembra [stanca]'
// - the lexicon knows these as a form of 'contentare', 'gonfiare', 'stancare'
// and some adjectives are a noun in the lexicon - 'è molto [dolce]', 'è più [caldo]'

const persons = ['FirstPerson', 'SecondPerson', 'ThirdPerson']
const plurals = new Set(['sono', 'siamo', 'siete', 'eravamo', 'eravate', 'erano', 'saremo', 'sarete', 'saranno', 'siano', 'sembrano', 'restano', 'rimangono', 'diventano'])
const females = new Set(['lei', 'essa', 'ella'])
// 'sono contenta', 'sei stanca?' - the speaker, or the listener
const firstSecond = new Set(['sono', 'sei', 'ero', 'eri', 'sarò', 'sarai', 'sembro', 'sembri'])
// adverbs that only an adjective follows - 'è così [dolce]', but 'è molto tempo', 'è proprio ora'
const degrees = new Set(['così', 'cosí', 'più', 'meno', 'abbastanza', 'piuttosto', 'assai'])
// nouns that are just as often an adjective, when they follow 'to be' with no article
const nounAdjectives = new Set(['dolce', 'dolci', 'fine', 'fini', 'pubblico', 'pubblica', 'pubblici', 'pubbliche', 'amaro', 'amara'])

const word = (term) => (term.text === '' && term.implicit ? term.implicit : term.normal)
const hasPunct = (term) => /[,;:.!?]/.test(term.post || '')

const tagPredicateAdjectives = function (doc) {
  const world = doc.world
  const setTag = world.methods.one.setTag
  const toAdjective = function (terms, n, reason) {
    terms[n].tags.clear()
    setTag([terms[n]], 'Adjective', world, false, reason)
    guessAdjGender(terms, n, world)
    guessAdjNumber(terms, n, world)
  }
  doc.docs.forEach((terms) => {
    terms.forEach((term, i) => {
      const str = word(term)
      if ((!essere.has(str) && !linking.has(str)) || !term.tags.has('Verb') || hasPunct(term)) {
        return
      }
      let n = i + 1
      let hasFiller = false
      let hasDegree = false
      while (terms[n] && fillers.has(terms[n].normal) && !hasPunct(terms[n])) {
        hasFiller = hasFiller || terms[n].normal !== 'non'
        hasDegree = hasDegree || degrees.has(terms[n].normal)
        n += 1
      }
      const next = terms[n]
      if (!next || next.implicit !== undefined || next.normal.length < 4) {
        return
      }
      const tags = next.tags
      // 'sono [contento]' - a present-tense verb can not follow 'to be'
      if (tags.has('Verb') && tags.has('PresentTense') && persons.some((tag) => tags.has(tag)) && !tags.has('Auxiliary')) {
        const before = terms[i - 1]
        const isFemale = before && (before.tags.has('FemaleNoun') || females.has(before.normal))
        const isPlural = plurals.has(str) || (before && before.tags.has('PluralNoun'))
        // '-o' is the surest - but 'è [colpa] mia', 'è [festa]'
        const fits = next.normal.endsWith('o') || hasFiller || (next.normal.endsWith('a') && (isFemale || firstSecond.has(str))) || (/[ie]$/.test(next.normal) && isPlural)
        if (fits) {
          toAdjective(terms, n, 'copula-verb-adjective')
        }
        return
      }
      // 'la frutta è [marcia]' - an adjective that is also a first-name
      if (tags.has('Person') && next.text === next.text.toLowerCase()) {
        const lexicon = world.model.one.lexicon
        const found = [].concat(lexicon.hasOwnProperty(next.normal) ? lexicon[next.normal] : [])
        if (found.some((tag) => /Adjective$/.test(tag))) {
          toAdjective(terms, n, 'copula-name-adjective')
        }
        return
      }
      // 'è molto [dolce]' - a bare noun, in the place of an adjective
      const isNoun = tags.has('Noun') && !tags.has('Pronoun') && !tags.has('ProperNoun') && !tags.has('Possessive')
      if (isNoun && (hasDegree || nounAdjectives.has(next.normal))) {
        // 'c'è più gente', 'ci sono più persone'
        const before = terms[i - 1]
        const after = terms[n + 1]
        const isThere = before && (before.implicit || before.normal) === 'ci'
        // 'è più [casa] mia', 'è il pubblico [ministero]'
        const isPhrase = after && !hasPunct(next) && (after.tags.has('Noun') || after.tags.has('Possessive'))
        if (!isThere && !isPhrase) {
          toAdjective(terms, n, 'copula-noun-adjective')
        }
      }
    })
  })
}
export default tagPredicateAdjectives
