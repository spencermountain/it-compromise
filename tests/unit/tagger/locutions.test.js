import test from 'tape'
import nlp from '../../_lib.js'
const here = '[locutions] '
nlp.verbose(false)

// 'grazie a' and 'a causa di' are prepositions, made of a few words
test('preposition-phrases:', function (t) {
  t.equal(nlp('grazie a te').has('^#Preposition #Preposition te'), true, here + 'grazie a')
  t.equal(nlp('grazie a te').has('#Conjunction'), false, here + 'grazie a is no conjunction')
  t.equal(nlp('a causa di questo').has('^#Preposition #Preposition #Preposition'), true, here + 'a causa di')
  // on its own, it is 'thanks'
  t.equal(nlp('grazie').has('^#Expression$'), true, here + 'grazie')
  t.equal(nlp('grazie mille').has('^#Expression #Expression$'), true, here + 'grazie mille')
  t.end()
})
