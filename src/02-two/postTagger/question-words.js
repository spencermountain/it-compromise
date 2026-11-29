// interrogatives are in the lexicon as #QuestionWord - 'dove', 'chi', 'quale', 'quanto'
// - but mid-sentence, outside of a question, they are a relative, or an adverb - 'la città dove vivo'
// and these ones are a question-word only in a question - 'Quando parti?', 'Che fai?', 'Cosa mangi?'

// what a lexicon question-word is, when it does not ask anything
const strong = {
  dove: 'Adverb',
  chi: 'Pronoun',
  quale: 'Pronoun',
  quali: 'Pronoun',
  qual: 'Pronoun',
  quanto: 'Adverb',
  quanta: 'Pronoun',
  quanti: 'Pronoun',
  quante: 'Pronoun',
}
// found anywhere in a question - 'Il treno quando parte?'
const anywhere = new Set(['quando', 'perché', 'perchè'])
// found only at the start of a question - 'Come stai?', but 'Pensi che venga?'
const atStart = new Set(['come', 'che', 'cosa'])

// an indirect question follows these - 'non so [dove] abita', 'dimmi [quando] arrivi', 'mi chiedo [perché]'
const askVerb =
  /^(so|sai|sa|sappiamo|sapete|sanno|sapev[oia]|sapevamo|sapevano|sapere|saprei|saprà|chied\p{L}+|chies[eio]|domand\p{L}+|capisc\p{L}+|capire|capito|spieg\p{L}+|indovin\p{L}+|immagin\p{L}+|scopr\p{L}+|decid\p{L}+|chissà|dimmi|dimmelo|ditemi|dica|dirmi|dirti|dirci)$/u
// asked without a question-mark, too
const indirect = new Set(['quando', 'perché', 'perchè', 'come', 'cosa'])
const clitics = new Set(['mi', 'ti', 'si', 'ci', 'vi', 'lo', 'la', 'li', 'le', 'gli', 'ne'])

const word = (term) => (term.text === '' && term.implicit ? term.implicit : term.implicit || term.normal)

// is this the first real word of its clause? - 'E dove vai?', 'Di dove sei?', 'Ciao, come stai?'
const isFirst = function (terms, i) {
  for (let n = i - 1; n >= 0; n -= 1) {
    const t = terms[n]
    // a new clause begins here
    if (/[,;:–—]/.test(t.post)) {
      return true
    }
    if (!t.tags.has('Preposition') && !t.tags.has('Conjunction') && !t.tags.has('Expression')) {
      // 'che cosa'
      return word(t) === 'che' && isFirst(terms, n)
    }
  }
  return true
}

// 'non so dove', 'dimmi come' - is the word before this one a verb of asking, or knowing?
const afterAsk = function (terms, i) {
  const before = terms[i - 1]
  return Boolean(before) && !/[,;:.!?]/.test(before.post) && before.tags.has('Verb') && askVerb.test(before.normal)
}
// 'Tua madre [come] sta?' - after the subject, and before the verb
const midQuestion = function (terms, i) {
  const before = terms[i - 1]
  let n = i + 1
  while (terms[n] && clitics.has(word(terms[n]))) {
    n += 1
  }
  const isSubject = before && before.tags.has('Noun') && !before.tags.has('Verb')
  return Boolean(isSubject && terms[n] && terms[n].tags.has('Verb'))
}

const clear = ['Noun', 'Conjunction', 'Adverb', 'Pronoun', 'Adjective']

const tagQuestionWords = function (doc) {
  const world = doc.world
  const { setTag, unTag } = world.methods.one
  const tagSet = world.model.one.tagSet
  const ask = (term, reason) => {
    clear.forEach((tag) => unTag([term], tag, tagSet))
    setTag([term], 'QuestionWord', world, false, reason)
  }
  doc.docs.forEach((terms) => {
    if (terms.length === 0) {
      return
    }
    const isQuestion = /\?/.test(terms[terms.length - 1].post)
    let found = false
    terms.forEach((term, i) => {
      const str = word(term)
      if (strong.hasOwnProperty(str)) {
        // 'il quale', 'la quale' - a relative pronoun
        const before = terms[i - 1]
        const afterArticle = before && before.tags.has('Determiner') && /^qual/.test(str)
        if (!afterArticle && ((isQuestion && !found) || isFirst(terms, i) || afterAsk(terms, i))) {
          found = true
          if (!term.tags.has('QuestionWord')) {
            ask(term, 'question-word')
          }
          return
        }
        if (term.tags.has('QuestionWord')) {
          unTag([term], 'QuestionWord', tagSet)
          setTag([term], strong[str], world, false, 'not-question-word')
        }
        return
      }
      // 'non so come si chiama', 'dimmi che cosa vuoi'
      if (afterAsk(terms, i)) {
        const after = terms[i + 1]
        if (indirect.has(str) || (str === 'che' && after && word(after) === 'cosa')) {
          ask(term, 'indirect-question')
          if (str === 'che') {
            ask(after, 'indirect-question')
          }
          return
        }
      }
      if (!isQuestion) {
        return
      }
      // 'Tua madre come sta?'
      if (str === 'come' && !found && midQuestion(terms, i)) {
        found = true
        ask(term, 'question-mid')
        return
      }
      if (anywhere.has(str) && !found) {
        found = true
        ask(term, 'question-word')
        return
      }
      if (atStart.has(str) && isFirst(terms, i)) {
        // 'la cosa', 'una cosa' are caught by isFirst - a determiner is before them
        found = true
        ask(term, 'question-start')
      }
    })
  })
}
export default tagQuestionWords
