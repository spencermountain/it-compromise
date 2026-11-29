import essereVerbs from './essere-verbs.js'
import { fromParticiple } from './compound.js'

// a participle after 'to be' is most often a predicate-adjective
// 'la cucina è [pulita]', 'sono [stanco]', 'sembra [preoccupata]', 'il coltello è [affilato]'
// - but not a compound tense - 'è [andata]', 'si è [alzata]'
// - and not a passive - 'è stata [fondata]', 'fu [sconfitto]', 'è [amato] da tutti'

// the present, imperfect and future of essere - the tenses that describe a state
const essere = new Set([
  'sono', 'sei', 'è', 'siamo', 'siete', 'ero', 'eri', 'era', 'eravamo', 'eravate', 'erano',
  'sarò', 'sarai', 'sarà', 'saremo', 'sarete', 'saranno', 'sia', 'siano', 'sarei', 'saresti', 'sarebbe',
  'saremmo', 'sareste', 'sarebbero',
])
// other verbs that take a predicate-adjective
const linking = new Set([
  'sembro', 'sembri', 'sembra', 'sembriamo', 'sembrate', 'sembrano', 'sembrava', 'sembravano',
  'pare', 'paiono', 'pareva',
  'resto', 'resti', 'resta', 'restiamo', 'restate', 'restano', 'restava',
  'rimango', 'rimani', 'rimane', 'rimaniamo', 'rimanete', 'rimangono', 'rimaneva',
  'divento', 'diventi', 'diventa', 'diventiamo', 'diventate', 'diventano', 'diventava',
])
// adverbs of degree - 'è molto educata'
const fillers = new Set(['molto', 'troppo', 'tanto', 'poco', 'più', 'meno', 'così', 'cosí', 'abbastanza', 'davvero', 'proprio', 'sempre', 'ancora', 'già', 'quasi', 'piuttosto', 'assai', 'non', 'mai', 'spesso', 'tutto', 'tutta', 'tutti', 'tutte'])
// verbs that take essere when they have no object - 'la festa è finita', 'è cambiato tutto'
const sometimes = new Set([
  'finire', 'cominciare', 'iniziare', 'terminare', 'cessare', 'continuare', 'cambiare', 'passare', 'trascorrere',
  'aumentare', 'diminuire', 'migliorare', 'peggiorare', 'scoppiare', 'esplodere', 'affondare', 'fallire',
  'mancare', 'servire', 'toccare', 'correre', 'saltare', 'volare', 'vivere', 'piovere', 'nevicare',
  'scadere', 'evadere', 'crollare', 'sbarcare', 'atterrare', 'decollare', 'sfuggire', 'spirare',
])
const reflexives = new Set(['mi', 'ti', 'si', 'ci', 'vi'])
// 'da Maria', 'dal vento' - the agent of a passive
const agents = new Set(['da', 'dal', 'dallo', 'dalla', 'dai', 'dagli', 'dalle'])

const word = (term) => (term.text === '' && term.implicit ? term.implicit : term.normal)

// a present passive needs no agent - 'la cena è [servita] alle otto', 'la posta è [consegnata] ogni giorno'
// there is no sure way to tell it from a state ('il negozio è [chiuso] ogni lunedì'), so we go by three things:
//  - the subject is a noun, and the verb is in the third person
//  - a time or a place comes right after the participle - 'alle otto', 'ogni giorno', 'domani', 'in panetteria'
//  - the participle is not one of these, which describe a state far more often than an event
const stative = new Set(
  ('chiuso aperto rotto pulito sporcato occupato impegnato sposato fidanzato seduto sdraiato vestito abituato preoccupato ' +
    'interessato arrabbiato annoiato emozionato innamorato ammalato malato bagnato salato educato affilato gonfiato situato ' +
    'collocato basato composto fatto coperto riservato vietato permesso incluso compreso escluso spento acceso parcheggiato ' +
    'affollato isolato abbandonato dedicato legato collegato connesso bloccato stupito sorpreso confuso deluso convinto ' +
    'spaventato eccitato rilassato stressato depresso soddisfatto distratto concentrato organizzato ordinato illuminato ' +
    'arredato ammobiliato ghiacciato gelato congelato esaurito scaduto perso smarrito nascosto appeso attaccato disposto ' +
    'obbligato costretto destinato previsto conosciuto amato apprezzato rispettato temuto odiato diffuso usato limitato ' +
    'stancato divorziato separato nato morto ubriacato addormentato sveglio sudato abbronzato truccato pettinato armato ' +
    'ferito colpito commosso dispiaciuto onorato felicitato pentito impaurito infuriato agitato calmato elevato ridotto').split(' ')
)
const thirdPerson = new Set(['è', 'sono', 'era', 'erano', 'sarà', 'saranno', 'sarebbe', 'sarebbero', 'sia', 'siano'])
const times = new Set(['ogni', 'sempre', 'spesso', 'subito', 'presto', 'tardi', 'ovunque', 'dappertutto'])
const atTime = new Set(['alle', 'alla', 'all', 'a', 'verso', 'entro', 'dopo', 'durante'])
const inPlace = new Set(['in', 'nel', 'nello', 'nella', 'nell', 'nei', 'negli', 'nelle', 'a', 'ad', 'presso'])
const isPassive = function (terms, i, n) {
  const subject = terms[i - 1]
  const hasSubject = Boolean(subject) && subject.tags.has('Noun') && !subject.tags.has('Pronoun')
  if (!hasSubject || !thirdPerson.has(word(terms[i])) || stative.has(terms[n].normal.replace(/[aie]$/, 'o'))) {
    return false
  }
  const after = terms[n + 1]
  const then = terms[n + 2]
  if (!after || /[,;:.!?]/.test(terms[n].post || '')) {
    return false
  }
  const str = word(after)
  if (times.has(str) || after.tags.has('Date')) {
    return true
  }
  // 'tutti i giorni', 'tutte le sere'
  if ((str === 'tutti' || str === 'tutte') && then && then.tags.has('Determiner')) {
    return true
  }
  if (!then) {
    return false
  }
  // 'alle otto', 'a mezzogiorno'
  if (atTime.has(str) && (then.tags.has('Value') || then.tags.has('Date') || /^(mezzogiorno|mezzanotte|pranzo|cena|colazione)$/.test(then.normal))) {
    return true
  }
  // 'in panetteria', 'nei negozi', 'a Roma'
  return inPlace.has(str) && then.tags.has('Noun') && !then.tags.has('Pronoun')
}

const tagParticipleAdjectives = function (doc) {
  const world = doc.world
  const { setTag, unTag } = world.methods.one
  const tagSet = world.model.one.tagSet
  doc.docs.forEach((terms) => {
    terms.forEach((term, i) => {
      const str = word(term)
      const isEssere = essere.has(str)
      if ((!isEssere && !linking.has(str)) || !term.tags.has('Verb')) {
        return
      }
      // 'si è alzata' - a reflexive is a compound tense
      const before = terms[i - 1] || {}
      if (reflexives.has(before.implicit || before.normal)) {
        return
      }
      let n = i + 1
      while (terms[n] && fillers.has(terms[n].normal)) {
        n += 1
      }
      const next = terms[n]
      if (!next || !next.tags.has('PastParticiple') || !/[ts][oaie]$/.test(next.normal)) {
        return
      }
      // 'è andata' - these verbs make their past tense with essere
      const inf = fromParticiple(next.normal, world)
      if (inf && (essereVerbs.has(inf) || sometimes.has(inf))) {
        return
      }
      // 'è amato da tutti' - a passive, with its agent
      const after = terms[n + 1]
      if (after && agents.has(after.normal)) {
        return
      }
      // 'è servita alle otto' - a passive, with a time or a place
      if (isEssere && isPassive(terms, i, n)) {
        return
      }
      unTag([next], 'Verb', tagSet)
      const tags = ['Adjective', /[ae]$/.test(next.normal) ? 'FemaleAdjective' : 'MaleAdjective']
      if (/[ie]$/.test(next.normal)) {
        tags.push('PluralAdjective')
      }
      setTag([next], tags, world, false, 'participle-adjective')
      // the verb is no auxiliary, then
      if (term.tags.has('Auxiliary')) {
        unTag([term], 'Auxiliary', tagSet)
        setTag([term], 'PresentTense', world, false, 'copula-not-aux')
      }
    })
  })
}
// 'una macchina [usata]', 'le finestre [chiuse]' - a participle right after its noun describes it
const tagAttributives = function (doc) {
  const world = doc.world
  const { setTag, unTag } = world.methods.one
  const tagSet = world.model.one.tagSet
  doc.docs.forEach((terms) => {
    terms.forEach((term, i) => {
      const noun = terms[i - 1]
      const det = terms[i - 2]
      if (!noun || !det || /^stat[oaie]$/.test(term.normal)) {
        return
      }
      const isPast = term.tags.has('PastParticiple') && /[ts][oaie]$/.test(term.normal)
      // 'acqua [frizzante]', 'un film [interessante]'
      const isPresent = term.tags.has('PresentParticiple') && /[ae]nt[ei]$/.test(term.normal)
      // 'pesche [profumate]', 'camicie [stirate]' - the feminine plural is also the 'voi' form of its verb
      const isVoi = term.tags.has('SecondPersonPlural') && /[aiu]te$/.test(term.normal) && noun.tags.has('PluralNoun') && /e$/.test(noun.normal)
      if (!isPast && !isPresent && !isVoi) {
        return
      }
      const isNoun = noun.tags.has('Noun') && !noun.tags.has('Pronoun') && !noun.tags.has('ProperNoun') && !/[,;:.!?]/.test(noun.post || '')
      // the noun needs something before it - 'una macchina', 'di seta', 'due uova'
      const isPhrase = ['Determiner', 'Possessive', 'Value', 'Preposition', 'Adjective'].some((tag) => det.tags.has(tag))
      if (!isNoun || !isPhrase || (det.tags.has('Pronoun') && !det.tags.has('Possessive'))) {
        return
      }
      unTag([term], 'Verb', tagSet)
      if (isPresent) {
        term.tags.clear()
        setTag([term], term.normal.endsWith('i') ? ['Adjective', 'PluralAdjective'] : 'Adjective', world, false, 'attributive-participle')
        return
      }
      if (isVoi) {
        term.tags.clear()
      }
      const tags = ['Adjective', /[ae]$/.test(term.normal) ? 'FemaleAdjective' : 'MaleAdjective']
      if (/[ie]$/.test(term.normal)) {
        tags.push('PluralAdjective')
      }
      setTag([term], tags, world, false, 'attributive-participle')
    })
  })
}
export { essere, linking, fillers, tagAttributives }
export default tagParticipleAdjectives
