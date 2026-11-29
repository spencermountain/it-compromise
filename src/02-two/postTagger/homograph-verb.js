// many verb-forms are also a noun or an adjective - 'cucina', 'porto', 'gioco', 'vive', 'sale'
// and the lexicon gives them to the noun.
// when a sentence has no verb at all, look for one of these, in a place where a verb goes.

const subjects = new Set(['io', 'tu', 'lui', 'lei', 'egli', 'ella', 'noi', 'voi', 'loro'])
// 'non [vive]', 'mi [porto]', 'dove [vivi]'
const before = new Set([
  'non', 'mi', 'ti', 'si', 'ci', 'vi', 'ne', 'dove', 'come', 'quando', 'perché', 'cosa', 'chi', 'quanto', 'anche',
  'sempre', 'spesso', 'oggi', 'domani', 'ora', 'adesso', 'qui',
])
// 'di giorno', 'di solito'
const diWords = new Set(['giorno', 'notte', 'sera', 'mattina', 'pomeriggio', 'solito', 'più', 'meno', 'rado', 'nuovo', 'corsa', 'fretta'])
const joins = new Set(['e', 'o', 'ma', 'poi'])
const tenses = { present: 'PresentTense', imperfect: 'ImperfectVerb', future: 'FutureTense' }
const persons = {
  first: 'FirstPerson',
  second: 'SecondPerson',
  third: 'ThirdPerson',
  firstPlural: 'FirstPersonPlural',
  secondPlural: 'SecondPersonPlural',
  thirdPlural: 'ThirdPersonPlural',
}
const nonFinite = ['Infinitive', 'Gerund', 'PastParticiple', 'PresentParticiple']

const isInfinitive = function (str, lexicon) {
  const tags = Object.prototype.hasOwnProperty.call(lexicon, str) ? lexicon[str] : null
  return tags === 'Infinitive' || (Array.isArray(tags) && tags.includes('Infinitive'))
}
const isFinite = (term) => term.tags.has('Verb') && term.tags.size > 1 && !nonFinite.some((tag) => term.tags.has(tag))
const isNoun = (term) => Boolean(term) && term.tags.has('Noun') && !term.tags.has('Pronoun')
// something that a verb can lead into - 'porto [il] libro', 'gioco [a] calcio', 'vive [qui]'
const isObject = function (term) {
  return Boolean(term) && (term.tags.has('Determiner') || term.tags.has('Preposition') || term.tags.has('Adverb') || term.tags.has('Value') || term.tags.has('Date'))
}

// 'verso il latte [in] una tazza' - a place to pour it
const places = new Set(['in', 'nel', 'nello', 'nella', 'nei', 'negli', 'nelle', 'su', 'sul', 'sullo', 'sulla', 'sui', 'sugli', 'sulle', 'dentro', 'sopra'])
// 'verso' is 'toward', far more often than 'i pour'
// .. so it is only a verb before something that can be poured - 'Verso il paese nel bosco' is no recipe
const pourable = new Set(
  ('latte acqua vino olio caffè tè birra succo brodo salsa sugo zucchero sale farina liquido bevanda contenuto miscela ' +
    'impasto panna aceto minestra zuppa benzina composto crema cioccolata spremuta tisana sciroppo detersivo pastella ' +
    'uova uovo burro miele riso pasta sabbia cemento vernice resto tutto').split(' ')
)
const isPouring = function (terms) {
  const after = terms[2]
  if (!terms[1] || !terms[1].tags.has('Determiner') || !after || after.tags.has('Value') || after.tags.has('Date')) {
    return false
  }
  if (!terms.slice(2, 4).some((t) => pourable.has(t.normal))) {
    return false
  }
  return terms.slice(3).some((t) => places.has(t.implicit || t.normal))
}
// 'la mia [vicina] porta fuori il cane', 'la [vecchia] legge il giornale' - an adjective that stands for a noun
const isNounLike = function (terms, i) {
  const term = terms[i]
  const det = terms[i - 1]
  if (!term || !det || !term.tags.has('Adjective')) {
    return false
  }
  return det.tags.has('Determiner') || det.tags.has('Possessive')
}
// .. and what follows its verb - not a preposition, as in 'la vecchia porta di legno'
const isClearObject = (term) => Boolean(term) && (term.tags.has('Determiner') || term.tags.has('Adverb') || term.tags.has('Particle'))

// a clause begins after one of these - 'il negozio [dove] lavoro', '[se] studi', 'il sentiero [che] porta al rifugio'
const openers = new Set(['che', 'dove', 'quando', 'se', 'perché', 'perchè', 'mentre', 'finché', 'appena'])
// .. and a relative clause, that the main clause carries on after
const relatives = new Set(['che', 'dove', 'cui'])
// 'guida tutta la notte [e] dorme di giorno'
const splits = new Set(['e', 'ed', 'ma', 'o', 'oppure', 'però'])
// 'domani [mattina]', 'ieri [sera]' - these are never the verb
const dayParts = new Set(['mattina', 'mattino', 'sera', 'pomeriggio', 'notte', 'giorno', 'settimana'])
const comparing = new Set(['più', 'meno', 'meglio', 'peggio', 'piuttosto', 'tanto'])
const hasComma = (term) => /[,;:]/.test(term.post || '')

// the clause that each word is in - split on commas, on 'e' and 'ma', and on the words that begin a clause
const getClauses = function (terms) {
  const list = []
  let clause = { start: 0, end: 0, opener: null, hasVerb: false, late: -1 }
  const close = function (end) {
    clause.end = end
    clause = { start: end, end, opener: null, hasVerb: false, late: -1 }
  }
  terms.forEach((term, i) => {
    const str = term.normal
    const isOpener = openers.has(str) && term.implicit === undefined && (term.tags.has('Conjunction') || term.tags.has('Adverb') || term.tags.has('Pronoun') || term.tags.has('QuestionWord'))
    const isSplit = splits.has(str) && term.tags.has('Conjunction')
    if ((isOpener || isSplit) && i > clause.start) {
      close(i)
    }
    list.push(clause)
    if (isOpener || isSplit) {
      // the clause starts after this word
      close(i + 1)
      clause.opener = isOpener ? term : null
    } else if (hasComma(term)) {
      close(i + 1)
    }
  })
  clause.end = terms.length
  const all = Array.from(new Set(list))
  all.forEach((c) => {
    c.hasVerb = terms.slice(c.start, c.end).some(isFinite)
  })
  // 'il giornalista | che ha scritto l'articolo vive a Milano' - one verb for two clauses
  all.forEach((c, n) => {
    const main = all[n - 2]
    const joiner = all[n - 1]
    if (!c.opener || !relatives.has(c.opener.normal) || !main || main.hasVerb || !joiner || joiner.end - joiner.start !== 1) {
      return
    }
    // the main clause is a noun-phrase, and nothing else in the sentence has a verb
    const subject = terms[joiner.start - 1]
    if (!subject || hasComma(subject) || !(subject.tags.has('Noun') || subject.tags.has('Adjective')) || all.some((o) => o !== c && o.hasVerb)) {
      return
    }
    const finite = []
    for (let i = c.start; i < c.end; i += 1) {
      if (isFinite(terms[i])) {
        finite.push(i)
      }
    }
    if (finite.length !== 1) {
      return
    }
    // after the verb, and its object - a word that a verb may hide in
    for (let i = finite[0] + 2; i < c.end; i += 1) {
      const term = terms[i]
      const prev = terms[i - 1]
      const next = terms[i + 1]
      const open = (term.tags.has('Noun') || term.tags.has('Adjective')) && !term.tags.has('Pronoun') && !term.tags.has('ProperNoun')
      const afterNoun = prev.tags.has('Noun') || prev.tags.has('Adverb') || prev.tags.has('PastParticiple') || prev.tags.has('Adjective')
      if (open && afterNoun && !prev.tags.has('Possessive') && (i + 1 === c.end || isObject(next))) {
        c.late = i
        return
      }
    }
  })
  return list
}

const homographVerbs = function (doc) {
  const world = doc.world
  const lexicon = world.model.one.lexicon
  const verb = world.methods.two.transform.verb
  const isVerb = (inf) => isInfinitive(inf, lexicon)
  const lookup = function (term) {
    // a verb with no tense is only a guess - 'non [mente]'
    const isGuess = term.tags.has('Verb') && term.tags.size === 1
    const isVerso = term.normal === 'verso' && term.tags.has('Preposition')
    if (term.implicit !== undefined || !(isGuess || isVerso || term.tags.has('Noun') || term.tags.has('Adjective'))) {
      return null
    }
    if (term.tags.has('Verb') && !isGuess) {
      return null
    }
    if (term.tags.has('Pronoun') || term.normal.length < 3 || dayParts.has(term.normal)) {
      return null
    }
    return verb.lookup(term.normal, { isVerb, known: true, tenses: Object.keys(tenses) })
  }
  const tag = function (term, hit, reason) {
    term.tags.clear()
    world.methods.one.setTag([term], ['Verb', tenses[hit.tense], persons[hit.person]], world, false, reason)
  }
  doc.docs.forEach((terms) => {
    const clauses = getClauses(terms)
    const isQuestion = terms.length > 0 && /\?/.test(terms[terms.length - 1].post || '')
    let person = null
    for (let i = 0; i < terms.length; i += 1) {
      const term = terms[i]
      const clause = clauses[i]
      const isFirst = i === clause.start
      const prev = isFirst ? undefined : terms[i - 1]
      const next = i + 1 < clause.end ? terms[i + 1] : undefined
      // 'il negozio dove [lavoro] chiude tardi', 'se [studi] con attenzione' - the first word of a clause like this is its verb
      const opener = clause.opener && isFirst ? clause.opener : null
      if (clause.hasVerb && !opener) {
        // 'il giornalista che ha scritto l'articolo [vive] a Milano' - the verb of the main clause, after a relative one
        if (i === clause.late) {
          const found = lookup(term)
          const hit = found ? found.hits.find((o) => o.person === 'third' || o.person === 'thirdPlural') : null
          if (hit) {
            tag(term, hit, 'homograph-verb-main')
          }
        }
        continue
      }
      const found = lookup(term)
      if (!found) {
        continue
      }
      if (opener) {
        // 'Che lavoro fai?', 'non so che lavoro fa' - there, the noun is asked about
        // .. and 'Che bello!', 'Che freddo!'
        const asks = opener.normal === 'che' && (opener === terms[0] || opener.tags.has('QuestionWord') || isQuestion || (terms[i + 1] && isFinite(terms[i + 1])))
        // 'quando [lavoro] e famiglia', 'se [pane] e acqua' are left alone
        const isList = next && joins.has(next.normal)
        // 'è più alto che [largo]' - a comparison
        const compares = opener.normal === 'che' && terms.slice(0, i).some((t) => comparing.has(t.normal))
        if (!asks && !isList && !compares) {
          tag(term, found.hits[0], 'homograph-verb-clause')
          person = clause.hasVerb ? person : found.hits[0].person
        }
        continue
      }
      // one more verb, for the same subject - 'lavoro di giorno e [studio] di notte'
      if (person !== null) {
        const hit = found.hits.find((o) => o.person === person)
        if (hit && terms[i - 1] && joins.has(terms[i - 1].normal)) {
          tag(term, hit, 'homograph-verb-and')
        }
        continue
      }
      let hit = null
      if (term.normal === 'verso' && term.tags.has('Preposition')) {
        // 'Verso il latte in una tazza.'
        hit = i === 0 && isPouring(terms) ? found.hits[0] : null
      } else if (!prev) {
        // 'Porto il libro.', 'Gioco a calcio.'
        // .. but 'Lavoro di squadra' is a noun-phrase, unlike 'Lavoro di notte'
        const after = terms[i + 2]
        const isOf = next && next.normal === 'di' && !(after && diWords.has(after.normal))
        // only the first clause of a sentence starts this way - not each part of 'pane, burro e marmellata'
        hit = i === 0 && isObject(next) && !isOf ? found.hits[0] : null
      } else if (subjects.has(prev.normal) || before.has(prev.normal)) {
        // 'lei vive a Roma', 'non vive più qui', 'dove vivi?'
        hit = found.hits[0]
      } else if (isNoun(prev) && isObject(next)) {
        // 'mia madre cucina la cena', 'il gatto sale sull'albero'
        hit = found.hits.find((o) => o.person === 'third' || o.person === 'thirdPlural')
      } else if (term.tags.has('Noun') && isNounLike(terms, i - 1) && isClearObject(next)) {
        // 'la mia vicina porta fuori il cane'
        hit = found.hits.find((o) => o.person === 'third' || o.person === 'thirdPlural')
      }
      if (hit) {
        tag(term, hit, 'homograph-verb')
        person = hit.person
      }
    }
  })
}
export default homographVerbs
