import tagCompounds from './compound.js'
import tagNounAdjectives from './noun-adjective.js'
import tagImperatives from './imperative.js'
import homographVerbs from './homograph-verb.js'
import tagArticles from './article-clitic.js'
import tagQuestionWords from './question-words.js'
import tagParticipleAdjectives, { tagAttributives } from './participle-adjective.js'
import tagNounHomographs from './noun-homograph.js'
import tagPredicateAdjectives from './predicate-adjective.js'
import tagContext from './context.js'
import tagNounPhrases from './noun-phrase.js'
import tagRelatives from './relative.js'

// these are run in order - each list is one sweep of the document, and a function is one step.
// all the rules in a list look at the same tags, so a rule that needs the result of another one goes in a later list.
// a rule may also have a 'filter', to look at its match before it is tagged

// articles that are never object-pronouns (l' splits to 'l')
const articles = '(il|i|un|uno|una|l)'
// these are articles OR proclitic object-pronouns - 'la pizza' vs 'la vedo'
const articleClitics = '(lo|la|le|gli)'
// preposition+article contractions
const prepArticles =
  '(al|allo|alla|ai|agli|alle|del|dello|della|dei|degli|delle|nel|nello|nella|nei|negli|nelle|sul|sullo|sulla|sui|sugli|sulle|dal|dallo|dalla|dai|dagli|dalle|col|coi)'
// other noun-introducers
const otherDets = '(questo|questa|questi|queste|quel|quello|quella|quelli|quelle|ogni|qualche|nessun|alcuni|alcune|molti|molte)'

// essere - to be
const essereForms =
  '(sono|sei|è|siamo|siete|ero|eri|era|eravamo|eravate|erano|fui|fosti|fu|fummo|foste|furono|sarò|sarai|sarà|saremo|sarete|saranno|sia|siano|fossi|fosse|fossimo|fossero|sarei|saresti|sarebbe|saremmo|sareste|sarebbero)'
// avere - to have
const avereForms =
  '(ho|hai|ha|abbiamo|avete|hanno|avevo|avevi|aveva|avevamo|avevate|avevano|ebbi|ebbe|ebbero|avrò|avrai|avrà|avremo|avrete|avranno|abbia|abbiano|avessi|avesse|avessimo|avessero|avrei|avresti|avrebbe|avremmo|avreste|avrebbero)'
// stare - progressive
const stareForms =
  '(sto|stai|sta|stiamo|state|stanno|stavo|stavi|stava|stavamo|stavate|stavano|starò|starai|starà|staremo|starete|staranno)'

// forms that stay verbs even after an article - "l'hai", "uno è"
const coreVerbs =
  '(è|era|erano|ero|sono|sei|siamo|siete|fu|furono|sarà|saranno|sia|siano|fosse|ho|hai|ha|abbiamo|avete|hanno|avevo|aveva|avevano|avrà|abbia|sto|stai|sta|stanno|stava|posso|puoi|può|possiamo|possono|poteva|potrà|devo|devi|deve|dobbiamo|devono|doveva|dovrà|voglio|vuoi|vuole|vogliamo|vogliono|voleva|vorrà|so|sai|sa|sanno|vado|vai|va|vanno|faccio|fai|fa|fanno|dico|dici|dice|dicono)'

// 'non lo so', 'non ne ho'
const objectPronouns = '(lo|la|le|li|gli|ne|mi|ti|si|ci|vi|me|te|ce|ve)'
// verb-forms that are rarely a noun, after 'lo/la/le/gli'
const finiteVerb =
  '(#FirstPerson|#SecondPerson|#FirstPersonPlural|#SecondPersonPlural|#ThirdPersonPlural|#ImperfectVerb|#FutureTense|#ConditionalVerb)'

// the noun of "l'amica" has no text of its own
const notElided = (terms, start) => terms[start].text !== ''
// an '-e' plural - 'due mele'
const endsInE = (terms, start) => /[^i]e$/.test(terms[start].normal)
// 'le offro un caffè' - is this word the only verb of its clause?
const isCliticVerb = function (terms, start) {
  const term = terms[start]
  const art = terms[start - 1]
  const before = terms[start - 2]
  if (/[,;:.!?]/.test(term.post || '') || /[,;:.!?]/.test(art.post || '')) {
    return false
  }
  // 'dopo la corsa', 'tutte le volte'
  if (before && !/[,;:.!?]/.test(before.post || '') && before.tags.has('Preposition')) {
    return false
  }
  // 'La maestra ci legge' - a clitic goes before its verb, so that verb is still to come
  const next = terms[start + 1]
  if (next && /^(mi|ti|ci|vi)$/.test(next.normal) && terms[start + 2]) {
    return false
  }
  // 'La commessa mi ha mostrato' - the verb is further along
  for (let i = start + 1; i < terms.length; i += 1) {
    const t = terms[i]
    if (t.tags.has('Verb') && !t.tags.has('Infinitive') && !t.tags.has('Gerund') && !t.tags.has('PastParticiple')) {
      return false
    }
    if (/[,;:.!?]/.test(t.post || '') || t.tags.has('Conjunction')) {
      break
    }
  }
  return true
}
// either of these lists
const either = (a, b) => `(${a.slice(1, -1)}|${b.slice(1, -1)})`

// the rules for one word, by the word or tag on either side of it - these are in ../leftRight
const leftRight = function (doc) {
  const { methods, model } = doc.world
  // each clause, between the commas
  const clauses = methods.two.quickSplit(doc.docs)
  methods.two.leftRight(clauses, model.two.leftRight, doc.world)
}

export default [
  // 'Dove abiti?', 'Che fai?' - but 'la città dove vivo'
  tagQuestionWords,
  [
    // a word after an article is a noun - 'la pizza', 'il potere'
    { match: `${articles} [#Verb]`, group: 0, notIf: `${coreVerbs}$`, tag: 'Noun', reason: 'art-noun' },
    { match: `${prepArticles} [#Verb]`, group: 0, notIf: `${coreVerbs}$`, tag: 'Noun', reason: 'prep-art-noun' },
    { match: `${otherDets} [#Verb]`, group: 0, notIf: `${coreVerbs}$`, tag: 'Noun', reason: 'det-noun' },
    // ..but 'lo vedo', 'la mangiavo' - only a third-person form looks like a noun ('la porta', 'la legge')
    { match: `${articleClitics} [#Verb]`, group: 0, notIf: `${either(coreVerbs, finiteVerb)}$`, tag: 'Noun', reason: 'art-clitic-noun' },
  ],
  [
    // ..unless an object follows - 'le offro un caffè', 'lo vede la sera'
    // ..but not 'La maestra ci legge una favola', 'dopo la corsa, le mie gambe' - with a verb further along, a comma, or a preposition before it
    { match: `${articleClitics} [#Noun] (un|uno|una|il|lo|la|i|gli|le|mi|ti|ci|vi)`, group: 0, filter: isCliticVerb, tag: 'PresentTense', reason: 'clitic-verb' },
  ],
  [
    // 'lo vedo' - the clitic before a verb is a pronoun
    { match: `[${articleClitics}] #Verb`, group: 0, tag: 'Pronoun', reason: 'clitic-pron' },
  ],
  // 'il tuo aiuto', 'in fretta', 'prende appunti' - nouns that the lexicon gives to a verb
  tagNounHomographs,
  // ..and choose again, by the noun, its agreement with the article, and the words around it - 'le stazioni', 'gli parla'
  tagArticles,
  [
    // 'verso' is 'toward' in the lexicon - but 'il verso', and 'non verso il vino'
    { match: '(il|un|i|del|al|nel|sul|dal|ogni|questo|quel|qualche|#Possessive) [verso]', group: 0, tag: ['Noun', 'MaleNoun', 'Singular'], reason: 'il-verso' },
    { match: '(io|non|mi|ti|ci|vi|gli|lo|li|ne) [verso]', group: 0, tag: ['Verb', 'PresentTense', 'FirstPerson'], reason: 'io-verso' },
    // 'tutto il giorno', 'tutto questo' - it is a determiner before another one
    { match: '[tutto] (il|lo|l|un|uno|questo|quel|quello|ciò|#Possessive)', group: 0, tag: 'Determiner', reason: 'tutto-il' },
    // 'il vicino bussa', 'il vicino di casa' - but 'nel vicino paese'
    { match: '(il|un|del|al|dal|nel|sul|col|questo|quel|ogni|qualche|#Possessive) [vicino] !#Noun', group: 0, tag: ['Noun', 'MaleNoun', 'Singular'], reason: 'il-vicino' },
    { match: '(il|un|del|al|dal|nel|sul|col|questo|quel|ogni|qualche|#Possessive) [vicino]$', group: 0, tag: ['Noun', 'MaleNoun', 'Singular'], reason: 'il-vicino' },
    // ('la via è stretta' and 'gli dei' are done in ../leftRight/by-word.js)
    // words that are something else, without an article - "l'ora", 'la specie', 'i guai'
    { match: `(l|lo|la|un|una|che|ogni|qualche|questa|quella|stessa|mezzo|mezza|${prepArticles}) [ora]`, group: 0, tag: ['Noun', 'FemaleNoun', 'Singular'], reason: 'art-ora' },
    { match: `(#Determiner|${prepArticles}) [specie]`, group: 0, tag: ['Noun', 'FemaleNoun'], reason: 'art-specie' },
    // 'è ora di andare', 'era ora che arrivasse' - it is time
    { match: '(è|era|sarà|sarebbe|sembra) [ora] (di|che)', group: 0, tag: ['Noun', 'FemaleNoun', 'Singular'], reason: 'è-ora-di' },
  ],
  [
    { match: '(#Determiner|#Preposition|#Possessive|#Adjective|#Value) [guai]', group: 0, tag: ['Noun', 'MaleNoun', 'PluralNoun'], reason: 'art-guai' },
  ],
  // 'la prima volta', 'prima mangia, poi dorme', 'parla piano'
  tagContext,
  // 'i medici', 'un italiano' - an adjective after a determiner, with no noun after it, is the noun
  tagNounAdjectives,
  // gender from indefinite article, and the other one-word rules
  leftRight,
  [
    //  un libro di cucina
    { match: '(un|uno) #Noun di [#Verb]', group: 0, tag: 'Noun', reason: 'un-x-di-vb' },
    // noun-verb homographs before an article are verbs - 'legge un libro'
    { match: `#Noun [(legge|porta|guida|nota|regola|forma|causa)] ${articles}`, group: 0, tag: 'PresentTense', reason: 'noun-vb-art' },
    // noun gender aggrement - but the l' of "l'amica" says nothing
    { match: '(il|lo|i|gli) [#Noun]', group: 0, filter: notElided, tag: 'MaleNoun', reason: 'm-noun' },
    { match: '(la|le|una) [#Noun]', group: 0, tag: 'FemaleNoun', reason: 'f-noun' },
    // i ginocchi
    { match: '(i|gli|le) [#Noun]', group: 0, tag: 'PluralNoun', reason: 'i-plural' },
    // lo studente, una lezione
    { match: '(il|lo|la|l|un|uno|una|ogni|qualche) [#Noun]', group: 0, notIf: '#Pronoun$', tag: 'Singular', reason: 'il-singular' },
    // 27° - '27th'
    { match: '[#Value] °', group: 0, tag: 'Ordinal', reason: 'number-ordinal' },
    // 'uno' and 'sei' are also number-words
    // standalone - 'uno'
    { match: '^[(uno|sei)]$', group: 0, tag: ['TextValue', 'Cardinal'], reason: 'lone-number' },
  ],
  [
    // phrasal verbs ('su' excluded - it is usually a preposition)
    // ..but not 'brilla sotto la luce' - there, it is a preposition
    { match: '#Verb (alzata|avanti|dietro|fuori|sotto|giu|giù|indietro|dentro|addosso)', notIf: '#Preposition', tag: '#PhrasalVerb #Particle', reason: 'phrasal' },
  ],
  [
    // 'vi arrabbiate' - a word right after a reflexive clitic is its verb
    { match: '(mi|ti|si|ci|vi) [#Adjective]', group: 0, tag: 'PresentTense', reason: 'clitic-verb-guess' },
    // 'voi finite il lavoro' - subject pronoun + misread adjective
    { match: '(io|tu|noi|voi) [#Adjective]', group: 0, notIf: '(stesso|stessa|stessi|stesse|due|tre)$', tag: 'PresentTense', reason: 'pron-verb-guess' },
    // non lavoro
    { match: 'non [#Noun]', group: 0, notIf: `${objectPronouns}$`, tag: 'Verb', reason: 'non-verb' },
  ],
  [
    // Come ti chiami? - the clitic pronoun gets the Reflexive tag
    { match: '[(mi|ti|si|ci|vi)] #Verb', group: 0, tag: 'Reflexive', reason: 'si-verb' },
    // non lo so - but not the object-pronoun before it
    { match: `non [${objectPronouns}] #Verb`, group: 0, tag: 'Pronoun', reason: 'non-clitic-verb' },
    // an '-e' plural is feminine - 'due mele'
    { match: '#PluralNoun', filter: endsInE, tag: 'FemaleNoun', reason: 'e-plural' },
  ],
  [
    // 'alle sei', 'le sei di sera', 'da sei anni' - six, after a preposition or an article
    { match: '(#Preposition|le|ore) [sei]', group: 0, tag: ['TextValue', 'Cardinal'], reason: 'prep-sei' },
    // 'Dai una mano' - 'dai' is a preposition with its article, so no article can follow it
    { match: '[dai] (un|una|uno|il|lo|la|le|gli|i|tutto|sempre|molto|troppo|retta|fastidio)', group: 0, tag: ['Verb', 'PresentTense', 'SecondPerson'], reason: 'dai-verb' },
    // 'sei anni' - six years
    { match: '[sei] #PluralNoun', group: 0, tag: ['TextValue', 'Cardinal'], reason: 'sei-plural' },
    // 'a uno è..' - one (person)
    { match: '[(uno|sei)] (è|sono|era|erano|fu|furono|sarà|saranno)', group: 0, tag: ['TextValue', 'Cardinal'], reason: 'num-copula' },
  ],
  [
    { match: '(tu|non|mi|ti|ci|gli|lo|la|li|ne|me|te|ce) [dai]', group: 0, tag: ['Verb', 'PresentTense', 'SecondPerson'], reason: 'tu-dai' },
  ],
  // 'sono contento', 'è molto dolce' - the word after 'to be' is no second verb
  tagPredicateAdjectives,
  [
    // auxiliary verbs
    // sono andato - essere + participle
    { match: `[${essereForms}] #Verb`, group: 0, tag: 'Auxiliary', reason: 'essere-aux' },
    // 'ha scritto' - a word after avere is its participle, not an adjective
    { match: `${avereForms} [#Adjective]`, group: 0, notIf: '(caldo|freddo)$', tag: 'PastParticiple', reason: 'avere-pp' },
  ],
  [
    // 'è stata fondata', 'venne sconfitto' - passive participles
    { match: '(fu|furono|venne|vennero|viene|vengono|è|era|erano|sarà|essere|stato|stata|stati|state) [/(at|ut|it)[oaie]$/]', group: 0, tag: 'PastParticiple', reason: 'passive-pp' },
  ],
  [
    // ho mangiato - avere + participle
    { match: `[${avereForms}] #PastParticiple`, group: 0, tag: 'Auxiliary', reason: 'avere-aux' },
    // sto mangiando - stare + gerund
    { match: `[${stareForms}] #Gerund`, group: 0, tag: 'Auxiliary', reason: 'stare-aux' },
  ],
  [
    // posso camminare - modal + infinitive
    // (root-tokens can't be or'd together in one match)
    { match: '[{volere}] (#Infinitive|#Reflexive)', group: 0, tag: 'Auxiliary', reason: 'modal-aux' },
  ],
  [
    { match: '[{potere}] (#Infinitive|#Reflexive)', group: 0, tag: 'Auxiliary', reason: 'modal-aux' },
  ],
  [
    { match: '[{dovere}] (#Infinitive|#Reflexive)', group: 0, tag: 'Auxiliary', reason: 'modal-aux' },
  ],
  [
    { match: '[{sapere}] (#Infinitive|#Reflexive)', group: 0, tag: 'Auxiliary', reason: 'modal-aux' },
  ],
  // 'ho sempre mangiato', 'è già partita' - a participle, further along
  tagCompounds,
  // 'la cucina è pulita' - a participle after 'to be' is an adjective, when it is no compound tense
  tagParticipleAdjectives,
  // 'una macchina usata' - and right after a noun
  tagAttributives,
  [
    // 'ti prego', 'la prego' - the verb, not the courtesy
    { match: '(ti|vi|la|lo|le|li|io|non) [prego]', group: 0, tag: ['Verb', 'PresentTense', 'FirstPerson'], reason: 'ti-prego' },
    // 'la scusa', 'una scusa' - an excuse
    { match: '(#Determiner|#Possessive|#Adjective) [scusa]', group: 0, tag: ['Noun', 'FemaleNoun', 'Singular'], reason: 'la-scusa' },
    // 'fallo subito!' - do it, not 'the foul'
    { match: '^[fallo] (#Adverb|tu|voi|pure)', group: 0, tag: 'Imperative', reason: 'fallo-imperative' },
  ],
  // 'fermati!', 'dagli il libro', 'Mangia la pasta!'
  tagImperatives,
  // 'mia madre [cucina] la cena', '[Porto] il libro'
  homographVerbs,
  // 'il [contadino] nutre le galline' - an adjective before that verb is the noun
  tagNounAdjectives,
  // 'un parco [pubblico]', 'il letto [dei] miei genitori', '[molto] denaro', 'ascolta [tutti]'
  tagNounPhrases,
  // 'la torta [che] hai preparato' - a relative pronoun
  tagRelatives,
  [
    // Che bello!
    { match: '^che #Adjective$', tag: 'Expression', reason: 'che-bello' },
  ],
]
