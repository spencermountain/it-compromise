// 'che' is a conjunction in the lexicon - 'penso [che] sia vero'
// but after a noun, and before a clause, it is a relative pronoun - 'la torta [che] hai preparato'

// nouns that take a clause of their own - 'il fatto che', 'ho paura che', 'in modo che'
const clauseNouns = new Set(
  ('fatto modo maniera caso condizione patto punto momento paura impressione bisogno speranza sensazione dubbio certezza ' +
    'timore voglia convinzione segno ipotesi idea notizia conferma prova rischio possibilità probabilità promessa').split(' ')
)
// 'ho detto a Maria che', 'ha spiegato agli studenti che' - the clause is what was said
const sayVerb =
  /^(dic|diss|dett|dir[eòà]|pens|cred|sper|sembr|pare$|parev|raccont|spieg|promett|promis|rispond|rispos|annunci|ricord|giur|scriv|scriss|scritt|so$|sai$|sa$|sapp|sanno|sapev|saput|ripet|comunic|avvis|avvert|conferm|dimostr|mostr|insegn|grid|url)/
const toWords = new Set(['a', 'ad', 'al', 'allo', 'alla', 'all', 'ai', 'agli', 'alle'])
// 'più libri che quaderni', 'meglio tardi che mai' - a comparison
const comparing = new Set(['più', 'meno', 'meglio', 'peggio', 'piuttosto', 'tanto', 'altro', 'maggiore', 'minore'])
// words that stand for a noun, before 'che' - 'quello che', 'ciò che', 'tutto quello che'
const standIns = new Set(['quello', 'quella', 'quelli', 'quelle', 'ciò', 'questo', 'questa', 'questi', 'queste', 'colui', 'colei', 'coloro', 'lui', 'lei', 'loro', 'noi', 'voi', 'io', 'tu', 'uno', 'una', 'qualcuno', 'qualcosa', 'nessuno', 'tutti', 'tutte'])
const clitics = new Set(['mi', 'ti', 'si', 'ci', 'vi', 'lo', 'la', 'li', 'le', 'gli', 'ne', 'me', 'te', 'ce', 've', 'glielo', 'gliela', 'non'])

const word = (term) => (term.text === '' && term.implicit ? term.implicit : term.implicit || term.normal)
// a comma may sit before a relative clause - 'la casa, che è grande, ..'
const isBreak = (term) => /[;:.!?]/.test(term.post || '')

// the noun that 'che' may refer to - or null
const findHead = function (terms, i) {
  const prev = terms[i - 1]
  if (!prev || isBreak(prev)) {
    return null
  }
  const str = word(prev)
  if (standIns.has(str)) {
    return prev
  }
  const tags = prev.tags
  const isNoun = tags.has('Noun') && !tags.has('Verb') && !tags.has('Date') && !(tags.has('Pronoun') && !tags.has('Possessive'))
  if (isNoun) {
    return prev
  }
  // 'un romanzo giallo che', 'la torta di mele che', 'un materasso nuovo che'
  if (tags.has('Adjective') || tags.has('Value')) {
    const before = terms[i - 2]
    if (before && !isBreak(before) && before.tags.has('Noun') && !before.tags.has('Pronoun')) {
      return before
    }
    const first = terms[i - 3]
    if (before && first && !isBreak(before) && !isBreak(first) && before.tags.has('Adjective') && first.tags.has('Noun')) {
      return first
    }
  }
  return null
}

// does a clause begin after this 'che'? - 'che [hai] preparato', 'che [mi] piace', 'che [mia madre] cucina'
const hasClause = function (terms, i) {
  let n = i + 1
  while (terms[n] && clitics.has(word(terms[n]))) {
    n += 1
  }
  const next = terms[n]
  if (!next) {
    return false
  }
  if (n > i + 1 || next.tags.has('Verb') || next.tags.has('Adverb')) {
    return true
  }
  // a subject, and its verb further along
  return terms.slice(n + 1).some((t) => t.tags.has('Verb') && !t.tags.has('Infinitive') && !t.tags.has('Gerund'))
}

const tagRelatives = function (doc) {
  const world = doc.world
  const setTag = world.methods.one.setTag
  doc.docs.forEach((terms) => {
    terms.forEach((term, i) => {
      if (word(term) !== 'che' || !term.tags.has('Conjunction') || i === 0) {
        return
      }
      const head = findHead(terms, i)
      if (!head || !hasClause(terms, i)) {
        return
      }
      // 'il fatto che', 'ho paura che'
      if (clauseNouns.has(word(head)) && head === terms[i - 1]) {
        return
      }
      const start = terms.indexOf(head)
      // the clause that we are in, up to the noun
      let from = start
      while (from > 0 && !/[,;:.!?]/.test(terms[from - 1].post || '') && word(terms[from - 1]) !== 'che') {
        from -= 1
      }
      const before = terms.slice(from, start)
      // 'ha più libri che quaderni', 'è più alto che largo'
      const next = terms[i + 1]
      if (before.some((t) => comparing.has(word(t))) && !(next.tags.has('Verb') || clitics.has(word(next)))) {
        return
      }
      // 'ho detto a Maria che vengo' - the one who was told, and what they were told
      const to = terms[start - 1]
      const told = to && toWords.has(word(to)) && to.tags.has('Preposition')
      if (told && before.some((t) => t.tags.has('Verb') && sayVerb.test(t.normal))) {
        return
      }
      term.tags.clear()
      setTag([term], ['Noun', 'Pronoun'], world, false, 'relative-che')
    })
  })
}
export default tagRelatives
