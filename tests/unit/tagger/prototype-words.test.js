import test from 'tape'
import nlp from '../../_lib.js'
const here = '[tagger/prototype-words] '

// words that are also properties of every javascript object
test('prototype-words', function (t) {
  const words = ['constructor', 'Constructor', 'toString', 'valueOf', 'hasOwnProperty', '__proto__', 'preconstructor', 'pre__proto__']
  const frames = ['X', 'X methods:', 'X!', 'il X', 'io X', 'è X', 'due X']
  // an invalid tag is only a warning
  const warn = console.warn // eslint-disable-line no-console
  let warnings = 0
  console.warn = () => { warnings += 1 } // eslint-disable-line no-console
  words.forEach(word => {
    frames.forEach(frame => {
      const str = frame.replace('X', word)
      t.doesNotThrow(() => nlp(str), here + str)
      t.equal(nlp(str).text(), str, here + str + ' text')
    })
  })
  console.warn = warn // eslint-disable-line no-console
  t.equal(warnings, 0, here + 'no invalid tags')
  t.end()
})
