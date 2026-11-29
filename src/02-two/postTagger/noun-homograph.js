import guessNounGender from '../preTagger/compute/3rd-pass/noun-gender.js'
import guessNounNumber from '../preTagger/compute/3rd-pass/noun-number.js'
import { names } from '../../01-one/lexicon/model/lexicon.js'
import { essere, linking } from './participle-adjective.js'

// many everyday nouns are also a form of some verb, and the lexicon gives them to the verb
// - 'aiuto', 'stipendio', 'anelli', 'risposta', 'fermata'
// here they are the noun again, in the places where no verb can go:
//  1. after a possessive                - 'il tuo [aiuto]', 'la sua [risposta]'
//  2. after a preposition               - 'in [ritardo]', 'con [calma]', 'di [corsa]'
//  3. after a determiner + adjective    - 'un buono [stipendio]', 'alla prossima [fermata]'
//  4. after a number                    - 'due [passi]'
//  5. right after another verb          - 'prende [appunti]', 'vende [anelli]', 'compra [vestiti]'
// and a name, or the name of a language:
//  6. 'un regalo per [Luca]', '[Chiara] e Matteo'
//  7. 'parlo [tedesco]', 'in [italiano]'

const persons = ['FirstPerson', 'SecondPerson', 'ThirdPerson', 'FirstPersonPlural', 'SecondPersonPlural', 'ThirdPersonPlural']
// forms that are always the verb - 'il mio è rotto', 'la tua ha fame'
const core = new Set(
  ('è era erano ero eri sono sei siamo siete fu furono sarà saranno sia siano fosse fossero ho hai ha abbiamo avete hanno ' +
    'avevo aveva avevano avrà abbia sto stai sta stanno stava posso puoi può possiamo possono poteva potrà devo devi deve ' +
    'dobbiamo devono doveva dovrà voglio vuoi vuole vogliamo vogliono voleva vorrà so sai sa sanno vado vai va vanno ' +
    'faccio fai fa fanno dico dici dice dicono viene vengono').split(' ')
)
// 'per', 'con' - but not 'prima' or 'dopo', which are adverbs too ('prima mangia, poi dorme')
const prepositions = new Set(['di', 'a', 'ad', 'da', 'in', 'con', 'su', 'per', 'tra', 'fra', 'senza', 'verso'])
// 'il', 'della', 'questo', 'ogni' - a noun-phrase begins here
const dets = new Set(
  ('il lo la i gli le l un uno una del dello della dell dei degli delle al allo alla all ai agli alle dal dallo dalla dall dai ' +
    'dagli dalle nel nello nella nell nei negli nelle sul sullo sulla sull sui sugli sulle col coi questo questa questi queste ' +
    'quel quello quella quei quegli quelle ogni qualche nessun nessuna alcuni alcune molti molte pochi poche').split(' ')
)
// these begin a clause with a verb of its own - 'la ragazza che canta balla bene'
const clauseWords = new Set(['che', 'cui', 'chi', 'dove', 'quando', 'se', 'perché', 'perchè', 'come', 'mentre', 'quale', 'quali', 'quanto'])
// 'è stato fatto', 'viene chiuso', 'va fatto', 'ha mangiato' - a participle after these is a verb
const auxiliaries = new Set(
  ('ho hai ha abbiamo avete hanno avevo avevi aveva avevamo avevate avevano ebbi ebbe ebbero avrò avrai avrà avremo avrete ' +
    'avranno abbia abbiano avessi avesse avessero avrei avresti avrebbe avremmo avreste avrebbero sto stai sta stiamo state ' +
    'stanno stavo stava stavano fui fu furono fosse fossero viene vengono veniva venivano venne vennero verrà verranno ' +
    'va vanno andava andavano').split(' ')
)
// first-names that are also an adjective, a noun, or a verb
const nameHomographs = new Set(
  ('chiara bianca rosa luca marina stella viola pia franco bruno angelo leone gioia serena grazia margherita vittoria gloria ' +
    'aurora alba luce celeste fiore pietro dario mario marco pino mimmo santo felice fortunato benedetto beato clemente ' +
    'costante modesto pio massimo primo ottavio augusto').split(' ')
)
const languages = new Set(
  ('italiano inglese francese tedesco spagnolo portoghese russo cinese giapponese arabo greco latino polacco olandese ' +
    'svedese turco coreano ebraico rumeno albanese ucraino danese norvegese finlandese ungherese ceco croato serbo').split(' ')
)
// 'parlo', 'studiamo', 'capisce' - verbs that take a language
const languageVerb = /^(parl|studi|impar|insegn|capi|tradu[cr])/

const word = (term) => (term.text === '' && term.implicit ? term.implicit : term.implicit || term.normal)
const hasPunct = (term) => /[,;:.!?"«»()–—]/.test(term.post || '')
const isTitleCase = (str) => /^\p{Lu}\p{Ll}/u.test(str)
const hasPerson = (term) => persons.some((tag) => term.tags.has(tag))
const isThird = (term) => term.tags.has('ThirdPerson') || term.tags.has('ThirdPersonPlural')
// a verb with a subject - 'mangia', 'vendono', but not 'mangiare', 'mangiando'
const isFinite = (term) => term.tags.has('Verb') && hasPerson(term) && !term.tags.has('Infinitive') && !term.tags.has('Gerund')
// a verb-form that a noun may hide in
const isForm = function (term) {
  if (!term.tags.has('Verb') || term.tags.has('Infinitive') || term.tags.has('Gerund') || term.tags.has('Auxiliary')) {
    return false
  }
  if (core.has(term.normal) || term.normal.length < 3 || term.implicit !== undefined) {
    return false
  }
  // 'arriverà', 'mangerebbe', 'parlavano' - no noun looks like these
  if (term.tags.has('FutureTense') || term.tags.has('ConditionalVerb') || term.tags.has('ImperfectVerb') || /[àòèéì]$/.test(term.normal)) {
    return false
  }
  return hasPerson(term) || term.tags.has('PastParticiple')
}
const isDet = function (term) {
  if (!term) {
    return false
  }
  return dets.has(word(term)) || term.tags.has('Possessive') || (term.tags.has('Determiner') && !term.tags.has('Pronoun'))
}
const isPossessive = function (terms, i) {
  const term = terms[i]
  if (!term || !term.tags.has('Possessive')) {
    return false
  }
  // 'loro mangiano', but 'il loro lavoro'
  if (term.normal === 'loro') {
    return isDet(terms[i - 1])
  }
  return true
}

const tagNounHomographs = function (doc) {
  const world = doc.world
  const setTag = world.methods.one.setTag

  const toNoun = function (terms, i, reason) {
    terms[i].tags.clear()
    setTag([terms[i]], 'Noun', world, false, reason)
    guessNounGender(terms, i, world)
    guessNounNumber(terms, i, world)
  }
  const toName = function (term, reason) {
    const tags = names.has(term.normal) || nameHomographs.has(term.normal) ? ['Person', 'FirstName'] : ['ProperNoun']
    term.tags.clear()
    setTag([term], tags, world, false, reason)
  }

  doc.docs.forEach((terms) => {
    const finite = terms.filter(isFinite)
    // 'il mio [lavora] e il tuo [dorme]' - are there verbs, other than the ones after a possessive?
    const hasOtherVerb = terms.some((t, n) => isFinite(t) && !isPossessive(terms, n - 1))
    let keptVerb = false
    // 'Il Nome Della Rosa' - a title says nothing about names
    const isTitle = terms.slice(1).some((t) => isTitleCase(t.text) && (t.tags.has('Preposition') || t.tags.has('Determiner') || t.tags.has('Conjunction')))
    let inClause = false
    terms.forEach((term, i) => {
      const prev = terms[i - 1]
      const next = terms[i + 1]
      const str = word(term)
      if (clauseWords.has(str)) {
        inClause = true
      }
      const tags = term.tags
      const isOpen = tags.has('Verb') || tags.has('Adjective')

      // 6. names
      if (!isTitle && isTitleCase(term.text) && term.implicit === undefined && !core.has(str)) {
        if (i > 0 && isOpen && !hasPunct(prev) && !/["«(]/.test(term.pre || '') && !tags.has('Auxiliary')) {
          // 'un regalo per Luca', 'la signora Rossi'
          toName(term, 'titlecase-name')
          return
        }
        const isName = names.has(str) || nameHomographs.has(str)
        if (i === 0 && isName && next && (isOpen || !tags.has('ProperNoun')) && (tags.has('Noun') || isOpen) && !tags.has('Pronoun') && !hasPunct(term)) {
          // 'Chiara e Matteo', 'Luca mangia'
          const after = terms[i + 2]
          const isPair = (next.normal === 'e' || next.normal === 'ed') && after && isTitleCase(after.text)
          if (isPair || (isOpen && isFinite(next))) {
            toName(term, 'first-name')
            return
          }
        }
      }
      // '[Aiuti] arrivano da tutto il mondo' - a plural before its verb is the subject
      if (i === 0 && next && isForm(term) && !tags.has('PastParticiple') && !tags.has('ThirdPersonPlural') && /[ie]$/.test(str) && !hasPunct(term)) {
        if (isFinite(next) && next.tags.has('ThirdPersonPlural')) {
          toNoun(terms, i, 'plural-subject')
          return
        }
      }
      if (!prev || hasPunct(prev)) {
        return
      }

      // 7. languages
      if (languages.has(str) && tags.has('Adjective') && !(next && next.tags.has('Noun') && !hasPunct(term))) {
        // 'parlo bene tedesco'
        const before = prev.tags.has('Adverb') && terms[i - 2] ? terms[i - 2] : prev
        const afterVerb = before.tags.has('Verb') && languageVerb.test(before.normal)
        if (afterVerb || prev.normal === 'in') {
          toNoun(terms, i, 'language-noun')
          return
        }
      }

      // 1. 'il mio [dovere]', 'il suo [potere]'
      if (tags.has('Infinitive') && !tags.has('Auxiliary') && isPossessive(terms, i - 1) && isDet(terms[i - 2])) {
        toNoun(terms, i, 'possessive-infinitive')
        return
      }
      if (!isForm(term)) {
        return
      }
      // 1. 'il tuo [aiuto]' - but 'il mio lavora in banca'
      // .. and 'il mio lavora e il tuo dorme' - the possessive is a pronoun, when these are the only verbs
      if (isPossessive(terms, i - 1)) {
        const hasMore = (next && !hasPunct(term)) || keptVerb
        const isVerb = isThird(term) && !tags.has('PastParticiple') && hasMore && (finite.length === 1 || (!hasOtherVerb && isDet(terms[i - 2])))
        if (isVerb) {
          keptVerb = true
          return
        }
        toNoun(terms, i, 'possessive-noun')
        return
      }
      // 2. 'in [fretta]', 'con [calma]'
      if (prepositions.has(word(prev)) && prev.tags.has('Preposition')) {
        toNoun(terms, i, 'preposition-noun')
        return
      }
      // 3. 'un buono [stipendio]' - but 'la piccola mangia la mela'
      if (prev.tags.has('Adjective') && isDet(terms[i - 2]) && !hasPunct(terms[i - 2])) {
        const isOnlyVerb = isThird(term) && finite.length === 1
        if (!isOnlyVerb) {
          toNoun(terms, i, 'adjective-noun')
          return
        }
      }
      // 4. 'due [passi]'
      if (prev.tags.has('Cardinal') && !/^(uno|una|sei)$/.test(prev.normal) && /[ie]$/.test(str) && finite.length > 1) {
        toNoun(terms, i, 'number-noun')
        return
      }
      // 5. 'ha mangiato [torta]', 'ho preso [appunti]'
      const before = terms[i - 2]
      if (prev.tags.has('PastParticiple') && !/^stat[oaie]$/.test(prev.normal) && before && auxiliaries.has(before.normal) && !inClause) {
        toNoun(terms, i, 'participle-noun')
        return
      }
      // 5. 'prende [appunti]' - two verbs do not sit side-by-side
      if (isFinite(prev) && !inClause && !essere.has(prev.normal) && !linking.has(prev.normal)) {
        // 'ho bisogno', 'ha fretta' - but 'ha mangiato'
        if (tags.has('PastParticiple') && (auxiliaries.has(prev.normal) || prev.tags.has('Auxiliary'))) {
          return
        }
        // '[Aiuti] arrivano' - there, the first word is the noun
        if (!isThird(prev) && isThird(term) && !tags.has('PastParticiple')) {
          return
        }
        toNoun(terms, i, 'verb-noun')
      }
    })
  })
}
export default tagNounHomographs
