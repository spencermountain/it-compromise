import test from 'tape'
import nlp from '../../_lib.js'
import { compile } from '../../../src/02-two/leftRight/_lib.js'
const here = '[left-right] '
nlp.verbose(false)

// rules for one word - ./src/02-two/leftRight/by-word.js
test('by-word:', function (t) {
  const arr = [
    ['la via è stretta', 'la #FemaleNoun'],
    ['abito in via Roma', 'in #Noun roma'],
    ['vado via', 'vado #Adverb'],
    ['gli dei greci', 'gli #PluralNoun greci'],
    ['il libro dei ragazzi', 'libro #Preposition ragazzi'],
  ]
  arr.forEach(function (a) {
    const [str, match] = a
    t.equal(nlp(str).has(match), true, here + `'${str}' has ${match}`)
  })
  t.end()
})

test('by-word, more:', function (t) {
  const arr = [
    ['secondo me è giusto', '^#Preposition me'],
    ['il secondo giorno', 'il #Value'],
    ['lungo il fiume', '^#Preposition'],
    ['un lungo viaggio', 'un #Adjective'],
    ['sopra il tavolo', '^#Preposition'],
    ['sotto il letto', '^#Preposition'],
    ['vado sopra', 'vado #Adverb'],
    ['di solito mangio tardi', 'di #Adverb'],
    ['di nuovo qui', 'di #Adverb'],
    ['un libro nuovo', 'libro #Adjective'],
    ['senza dubbio', 'senza #Noun'],
    ['è mio dovere', 'mio #Noun'],
  ]
  arr.forEach(function (a) {
    const [str, match] = a
    t.equal(nlp(str).has(match), true, here + `'${str}' has ${match}`)
  })
  t.end()
})

// each of these fails without its rule
test('proven rules:', function (t) {
  const arr = [
    ['due anni fa', 'anni #Adverb'],
    ['tempo fa', 'tempo #Adverb'],
    ['piano piano', '^#Adverb #Adverb'],
    ['il solo modo', 'il #Adjective modo'],
    ['in quanto studente', 'in #Conjunction'],
    ['il bene comune', 'il #Noun'],
    ['il perché non importa', 'il #Noun'],
    ['un tessuto fino', 'tessuto #Adjective'],
    ['lui fa il medico', 'lui #Verb'],
    ['parla piano', 'parla #Adverb'],
    ['non solo lui', 'non #Adverb'],
    ['quanto costa', '^#QuestionWord'],
    ['sto bene', 'sto #Adverb'],
    ['fino a domani', '^#Preposition'],
  ]
  arr.forEach(function (a) {
    const [str, match] = a
    t.equal(nlp(str).has(match), true, here + `'${str}' has ${match}`)
  })
  t.end()
})

// rules for a tag - ./src/02-two/leftRight/by-tag.js
test('by-tag:', function (t) {
  const arr = [
    ['uno studente', 'uno #MaleNoun'],
    ['un poeta', 'un #MaleNoun'],
    ['un panda', 'un #MaleNoun'],
  ]
  arr.forEach(function (a) {
    const [str, match] = a
    t.equal(nlp(str).has(match), true, here + `'${str}' has ${match}`)
  })
  t.end()
})

test('a broken rule throws:', function (t) {
  const rule = compile({ 'foo|bar': ['^una _ (b|#Noun)$ -> #Adverb | !#Adjective'] }).bar[0]
  t.deepEqual(rule.actions, [{ tag: 'Adverb' }, { unTag: 'Adjective' }], here + 'actions')
  t.equal(rule.start, 1, here + 'start')
  t.equal(rule.end, 1, here + 'end')
  t.throws(() => compile({ foo: ['a _ #Adverb'] }), here + 'no arrow')
  t.throws(() => compile({ foo: ['a b _ -> #Adverb'] }), here + 'two words before')
  t.throws(() => compile({ foo: ['a -> #Adverb'] }), here + 'no target')
  t.throws(() => compile({ foo: ['a _ -> Adverb'] }), here + 'no hash')
  t.end()
})

test('quickSplit:', function (t) {
  const split = str => {
    const doc = nlp(str)
    return doc.methods.two.quickSplit(doc.docs)
  }
  t.equal(split('vengo, se posso').length, 2, here + 'two clauses')
  // a list of adjectives is one clause
  t.equal(split('una grande, vecchia casa').length, 1, here + 'adjectives')
  t.end()
})
