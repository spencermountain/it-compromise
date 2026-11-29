import guessAdjGender from '../preTagger/compute/3rd-pass/adj-gender.js'
import guessAdjNumber from '../preTagger/compute/3rd-pass/adj-number.js'
import guessNounGender from '../preTagger/compute/3rd-pass/noun-gender.js'
import guessNounNumber from '../preTagger/compute/3rd-pass/noun-number.js'
import { adjForms } from '../../01-one/lexicon/model/lexicon.js'
import { essere } from './participle-adjective.js'

// the small words of a noun-phrase, and the words that the lexicon gives to the wrong side of it
//  1. an adjective after its noun      - 'un parco [pubblico]', 'i capelli [ricci]', 'delle fragole [dolci]'
//  2. the name of a subject            - 'un esercizio di [matematica]', 'studia [chimica]'
//  3. 'di' + article                   - 'il letto [dei] miei genitori' is 'of the', 'compro [delle] fragole' is 'some'
//  4. a quantifier before its noun     - '[molto] denaro', '[troppo] zucchero'
//  5. a word that stands for its noun  - '[quello] fresco', 'ascolta [tutti]', 'non ho mangiato [niente]', "l'[altro]"
//  6. 'altro' between an article and a noun - "un'[altra] città"
//  7. 'ho dormito [male]'

// nouns that are just as often an adjective - and that our list of adjectives does not have
const nounAdjectives = new Set(['dolce', 'dolci', 'amaro', 'amara', 'amari', 'amare', 'fine', 'fini', 'pubblico', 'pubblica', 'pubblici', 'pubbliche'])
// 'lo beve [dolce]', 'lo prende [amaro]'
const bare = new Set(['dolce', 'amaro', 'amara'])
// 'studia [chimica]', 'insegna [matematica]'
const studyVerb = /^(studi|insegn|impar|ama|amo|odi|adoro|adora|preferisc|ripass|ripet)/
// 'di matematica', 'in fisica'
const subjectPreps = new Set(['di', 'in', 'per', 'con', 'a'])

// 'di' + article
const diPlural = new Set(['dei', 'degli', 'delle'])
const diSingular = new Set(['del', 'dello', 'della'])
// verbs that take 'di' - 'parlo del film', 'si occupa dei bambini', 'ho bisogno della macchina'
const diVerb =
  /^(parl|discut|discuss|tratt|ricord|dimentic|occup|fid|accorg|accort|innamor|lament|vergogn|pent|dubit|soffr|soffert|preoccup|interess|approfitt|abus|content|accontent|riemp|copr|copert|priv|liber|necessit|manc|god|stuf|stanc|ringrazi|avverti|inform|convin|sbarazz|impadron|burl|rid[oeia]|ris[oeia]$|mor[eio]|muoi|muor|viv[oeia]|vissut|bisogn)/
// adverbs that take 'di' - 'prima della cena', 'invece del treno', 'più del solito'
const diAdverb = new Set(['prima', 'invece', 'fuori', 'più', 'meno', 'meglio', 'peggio'])
// quantifiers that stand before 'of the' - 'alcuni dei ragazzi', 'uno degli studenti'
const partOf = new Set(['uno', 'una', 'alcuni', 'alcune', 'molti', 'molte', 'pochi', 'poche', 'nessuno', 'nessuna', 'ognuno', 'ognuna', 'ciascuno', 'ciascuna', 'qualcuno', 'tanti', 'tante', 'parecchi', 'troppi', 'tutti', 'tutte', 'quello', 'quella', 'quelli', 'quelle', 'entrambi', 'entrambe'])
const joins = new Set(['e', 'ed', 'o', 'oppure', 'né', 'ma'])

// 'molto', as a quantifier - these are adverbs in the lexicon
const quantifiers = new Set(['molto', 'poco', 'tanto', 'troppo', 'parecchio'])
// demonstratives that can stand alone - 'quel' and 'quei' can not
const demonstratives = new Set(['quello', 'quella', 'quelli', 'quelle', 'questo', 'questa', 'questi', 'queste'])
const everyone = new Set(['tutti', 'tutte'])
const nothing = new Set(['niente', 'nulla'])
const others = new Set(['altro', 'altra', 'altri', 'altre'])
// an article, or another word that begins a noun-phrase
const beforeOther = new Set(
  ('il lo la i gli le l un uno una del dello della dell dei degli delle al allo alla all ai agli alle dal dallo dalla dall dai ' +
    'dagli dalle nel nello nella nell nei negli nelle sul sullo sulla sull sui sugli sulle col coi questo questa questi queste ' +
    'quel quello quella quei quegli quelle ogni qualche nessun nessuna qualcun').split(' ')
)

const word = (term) => (term.text === '' && term.implicit ? term.implicit : term.implicit || term.normal)
const hasPunct = (term) => /[,;:.!?]/.test(term.post || '')
const isLowerCase = (str) => str !== '' && str.charAt(0) === str.charAt(0).toLowerCase()
// a noun that is no pronoun, and no name
const isCommonNoun = (term) => Boolean(term) && term.tags.has('Noun') && !term.tags.has('Pronoun') && !term.tags.has('Possessive') && !term.tags.has('Verb')
const isFinite = (term) => term.tags.has('Verb') && !term.tags.has('Infinitive') && !term.tags.has('Gerund') && !term.tags.has('PastParticiple')

// does this adjective agree with this noun? - by their endings
const agrees = function (noun, str) {
  const isPlural = noun.tags.has('PluralNoun')
  const n = noun.normal
  if (isPlural) {
    if (!/[ie]$/.test(str)) {
      return false
    }
    // 'fragole dolci', 'scarpe nuove' - but not 'ragazzi belle'
    return !(n.endsWith('i') && str.endsWith('e'))
  }
  if (!/[oae]$/.test(str)) {
    return false
  }
  // 'un parco pubblico', 'una piazza pubblica', 'un caffè dolce'
  if (str.endsWith('a')) {
    return n.endsWith('a') || n.endsWith('e') || noun.tags.has('FemaleNoun')
  }
  if (str.endsWith('o')) {
    return !noun.tags.has('FemaleNoun') || n.endsWith('o')
  }
  return true
}

const tagNounPhrases = function (doc) {
  const world = doc.world
  const setTag = world.methods.one.setTag
  const retag = function (term, tags, reason) {
    term.tags.clear()
    setTag([term], tags, world, false, reason)
  }
  const toAdjective = function (terms, i, reason) {
    retag(terms[i], 'Adjective', reason)
    guessAdjGender(terms, i, world)
    guessAdjNumber(terms, i, world)
  }
  const toNoun = function (terms, i, reason) {
    retag(terms[i], 'Noun', reason)
    guessNounGender(terms, i, world)
    guessNounNumber(terms, i, world)
  }

  doc.docs.forEach((terms) => {
    // what the last 'di' + article was, in this sentence - for 'delle fragole e [delle] pesche'
    let lastDi = null
    terms.forEach((term, i) => {
      const str = word(term)
      const tags = term.tags
      const prev = terms[i - 1] && !hasPunct(terms[i - 1]) ? terms[i - 1] : null
      const next = terms[i + 1] && !hasPunct(term) ? terms[i + 1] : null
      const isSplit = term.implicit !== undefined

      // 1. 'i capelli [ricci]' - a surname is not written in lowercase
      if ((tags.has('LastName') || tags.has('FirstName')) && i > 0 && isLowerCase(term.text) && adjForms.has(str) && !isSplit) {
        if (prev && (prev.tags.has('Noun') || prev.tags.has('Verb') || prev.tags.has('Adverb'))) {
          toAdjective(terms, i, 'lowercase-adjective')
          return
        }
      }
      // 1. 'un parco [pubblico]', 'delle fragole [dolci]' - a noun, after a noun that it agrees with
      if (isCommonNoun(term) && !tags.has('ProperNoun') && !isSplit && (adjForms.has(str) || nounAdjectives.has(str))) {
        if (prev && isCommonNoun(prev) && !prev.tags.has('ProperNoun') && agrees(prev, str)) {
          // 'il medico [chirurgo] opera' is left alone - but there is no such pair in our list of adjectives
          toAdjective(terms, i, 'noun-adjective')
          return
        }
        // 'lo beve [dolce]', 'lo prende [amaro]' - with no article, at the end
        if (prev && isFinite(prev) && !next && bare.has(str)) {
          const before = terms[i - 2]
          if (before && before.tags.has('Pronoun')) {
            toAdjective(terms, i, 'verb-bare-adjective')
            return
          }
        }
      }

      // 2. 'un esercizio di [matematica]', 'studia [chimica]' - the name of a subject
      if (tags.has('Adjective') && /ica$/.test(str) && prev && !isSplit) {
        const isHead = next && (isCommonNoun(next) || next.tags.has('Adjective'))
        const afterPrep = prev.tags.has('Preposition') && subjectPreps.has(word(prev))
        const afterVerb = prev.tags.has('Verb') && studyVerb.test(prev.normal)
        if (!isHead && (afterPrep || afterVerb)) {
          toNoun(terms, i, 'subject-noun')
          return
        }
      }

      // 3. 'di' + article - 'of the', or 'some'
      if ((diPlural.has(str) || diSingular.has(str)) && !isSplit && (tags.has('Determiner') || tags.has('Preposition')) && next) {
        const isPlural = diPlural.has(str)
        // look back, over the adverbs - 'compro sempre delle mele'
        let n = i - 1
        while (n >= 0 && !hasPunct(terms[n]) && (word(terms[n]) === 'non' || (terms[n].tags.has('Adverb') && !diAdverb.has(word(terms[n]))))) {
          n -= 1
        }
        const before = n >= 0 && !hasPunct(terms[n]) ? terms[n] : null
        let choice = null
        if (!before) {
          // '[Dei] ragazzi giocano in cortile'
          choice = isPlural ? 'Determiner' : null
        } else {
          const b = word(before)
          const t = before.tags
          if (diAdverb.has(b)) {
            choice = 'Preposition'
          } else if (t.has('Conjunction') && joins.has(b)) {
            // 'delle fragole e [delle] pesche', 'il libro di Marco e [della] sorella'
            choice = lastDi || (isPlural ? 'Determiner' : null)
          } else if (t.has('Conjunction') || t.has('QuestionWord')) {
            choice = isPlural ? 'Determiner' : null
          } else if (t.has('Verb')) {
            if (essere.has(b)) {
              // 'ci sono [delle] mele', 'sono [dei] bravi ragazzi' - but 'sono [dei] miei genitori', 'è [del] nonno'
              choice = isPlural && !next.tags.has('Possessive') ? 'Determiner' : 'Preposition'
            } else {
              choice = diVerb.test(b) ? 'Preposition' : 'Determiner'
            }
          } else if (t.has('Preposition')) {
            // 'con [degli] amici'
            choice = 'Determiner'
          } else if (t.has('Noun') || t.has('Adjective') || t.has('Value') || partOf.has(b)) {
            // 'il letto [dei] miei genitori', 'la stazione [degli] autobus', 'uno [dei] ragazzi'
            choice = 'Preposition'
          }
        }
        if (choice) {
          lastDi = choice
          if (!tags.has(choice)) {
            retag(term, choice, choice === 'Preposition' ? 'di-article-of' : 'di-article-some')
          }
        }
        return
      }

      // 4. '[molto] denaro', '[troppo] zucchero' - but 'molto bene', 'è molto caro'
      if (quantifiers.has(str) && tags.has('Adverb') && next && isCommonNoun(next) && !next.tags.has('PluralNoun') && !next.tags.has('ProperNoun')) {
        const noun = next.normal
        const isMale = !next.tags.has('FemaleNoun') || noun.endsWith('o')
        const afterBe = prev && essere.has(word(prev))
        if (isMale && !afterBe && !/a$/.test(noun)) {
          retag(term, 'Determiner', 'quantifier-noun')
          return
        }
      }

      // 5. '[quello] fresco', '[questo] è mio', 'di [quelli] che ho letto'
      if (demonstratives.has(str) && tags.has('Determiner') && !isSplit) {
        let alone = !next || next.tags.has('Verb') || next.tags.has('Preposition') || next.tags.has('Conjunction') || next.tags.has('Adverb') || next.tags.has('Negative')
        alone = alone || (next && next.tags.has('Pronoun') && !next.tags.has('Possessive'))
        if (!alone && next.tags.has('Adjective')) {
          // 'quello rosso' - but 'questa bella casa'
          const after = hasPunct(next) ? null : terms[i + 2]
          alone = !after || !(after.tags.has('Noun') || after.tags.has('Adjective'))
        }
        if (alone) {
          retag(term, ['Noun', 'Pronoun'], 'demonstrative-pronoun')
          return
        }
      }
      // 5. 'ascolta [tutti] con pazienza', 'lo sanno [tutti]' - but 'tutti i giorni', 'sono tutti felici'
      if (everyone.has(str) && tags.has('Determiner')) {
        if (!next || next.tags.has('Preposition') || next.tags.has('Verb') || next.tags.has('Adverb') || next.tags.has('Conjunction') || next.tags.has('Negative')) {
          retag(term, ['Noun', 'Pronoun'], 'tutti-pronoun')
          return
        }
      }
      // 5. 'non ho mangiato [niente]', '[niente] è cambiato' - but 'niente zucchero'
      if (nothing.has(str) && tags.has('Negative')) {
        if (!next || !isCommonNoun(next)) {
          retag(term, ['Noun', 'Pronoun'], 'niente-pronoun')
          return
        }
      }
      // 6. "un'[altra] città", "l'[altro] giorno" - and 5. 'gli [altri]'
      if (others.has(str) && tags.has('Determiner') && prev) {
        const p = word(prev)
        if (beforeOther.has(p) || prev.tags.has('Possessive') || prev.tags.has('Value')) {
          const after = next && !hasPunct(next) ? terms[i + 2] : null
          const hasNoun = next && (isCommonNoun(next) || (next.tags.has('Adjective') && after && isCommonNoun(after)))
          if (hasNoun) {
            toAdjective(terms, i, 'article-altro')
          } else if (!next || !next.tags.has('Adjective')) {
            retag(term, ['Noun', 'Pronoun'], 'altro-pronoun')
          }
          return
        }
      }

      // 7. 'ho dormito [male]', 'sta molto [male]' - but 'il male', 'fare del male'
      if (str === 'male' && (tags.has('Noun') || tags.has('Verb')) && prev && !prev.tags.has('Determiner') && !prev.tags.has('Preposition')) {
        const before = prev.tags.has('Adverb') && terms[i - 2] && !hasPunct(terms[i - 2]) ? terms[i - 2] : prev
        if (before.tags.has('Verb') && (!next || !next.tags.has('Preposition') || word(next) !== 'di')) {
          retag(term, 'Adverb', 'verb-male')
        }
      }
    })
  })
}
export default tagNounPhrases
