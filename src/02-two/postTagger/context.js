import { fromParticiple } from './compound.js'
import { essere, linking } from './participle-adjective.js'

// a few words that are read by the words around them

// 'prima di cena', 'prima della partenza' - before
const ofWords = new Set(['di', 'd', 'del', 'dello', 'della', 'dell', 'dei', 'degli', 'delle', 'che'])
// 'la prima volta', 'alla prima fermata' - the first
const feminine = new Set(['la', 'una', 'della', 'alla', 'nella', 'sulla', 'dalla', 'questa', 'quella', 'ogni'])
// 'il piano di lavoro', 'piano terra', 'piano e violino' - a plan, a floor, or a piano
const afterPiano = new Set(['di', 'd', 'del', 'dello', 'della', 'dell', 'dei', 'degli', 'delle', 'e', 'ed', 'o', 'terra', 'cottura'])

// 'è stato [scritto]', 'sono state [viste]' - the passive of a compound tense
const been = new Set(['stato', 'stata', 'stati', 'state'])

// 'parla forte', 'corre veloce', 'lavora sodo', 'vola alto' - an adjective that tells how
const flat = new Set(['forte', 'chiaro', 'veloce', 'lento', 'giusto', 'sodo', 'duro', 'alto', 'basso', 'diritto', 'dritto', 'lontano', 'vicino', 'svelto'])

// 'più forte', 'molto veloce'
const degree = new Set(['più', 'molto', 'troppo', 'così', 'meno', 'tanto', 'abbastanza', 'davvero', 'piuttosto'])

const avere = new Set(['ho', 'hai', 'ha', 'abbiamo', 'avete', 'hanno', 'avevo', 'avevi', 'aveva', 'avevamo', 'avevate', 'avevano'])

const word = (term) => (term.text === '' && term.implicit ? term.implicit : term.normal)
const hasPunct = (term) => /[,;:.!?]/.test(term.post || '')

const tagContext = function (doc) {
  const world = doc.world
  const setTag = world.methods.one.setTag
  const retag = function (term, tags, reason) {
    term.tags.clear()
    setTag([term], tags, world, false, reason)
  }
  doc.docs.forEach((terms) => {
    terms.forEach((term, i) => {
      const prev = terms[i - 1]
      const next = terms[i + 1]
      const str = word(term)
      // 'prima' is a preposition in the lexicon - but 'before' always takes 'di' or 'che'
      if (str === 'prima' && term.tags.has('Preposition')) {
        if (next && !hasPunct(term) && ofWords.has(word(next))) {
          return
        }
        const isFirst = prev && !hasPunct(prev) && (feminine.has(word(prev)) || prev.tags.has('Possessive'))
        if (isFirst) {
          // 'la prima volta'
          retag(term, ['TextValue', 'Ordinal'], 'la-prima')
        } else {
          // 'prima mangia, poi dorme', 'dovevi dirlo prima'
          retag(term, 'Adverb', 'prima-adverb')
        }
        return
      }
      // 'è stato [scritto] nel 1990' - an irregular participle, that the lexicon has as an adjective
      if (prev && been.has(prev.normal) && terms[i - 2] && essere.has(word(terms[i - 2])) && term.tags.has('Adjective') && !hasPunct(prev)) {
        if (/[ts][oaie]$/.test(str) && fromParticiple(str, world)) {
          retag(term, ['Verb', 'PastParticiple'], 'stato-participle')
        }
        return
      }
      // 'è stato bravo', 'sei molto brava' - not the cheer
      if (/^brav[oaie]$/.test(str) && term.tags.has('Expression') && prev && !hasPunct(prev)) {
        retag(term, 'Adjective', 'verb-bravo')
        return
      }
      // '[Nessuno] risponde' - nobody, as the subject of a verb
      if (str === 'nessuno' && term.tags.has('Negative') && next && !hasPunct(term) && next.tags.has('Verb')) {
        retag(term, ['Noun', 'Pronoun'], 'nessuno-verb')
        return
      }
      // 'il cane abbaia [forte]', 'lavora [sodo]' - but 'è forte', 'un vento forte'
      if (flat.has(str) && (term.tags.has('Adjective') || str === 'sodo') && prev && !hasPunct(prev)) {
        // 'parla più [forte]', 'corre molto [veloce]' - look past a word of degree
        let v = i - 1
        while (v > 0 && degree.has(word(terms[v])) && !hasPunct(terms[v - 1])) {
          v -= 1
        }
        const verb = terms[v]
        const before = terms[v - 1]
        // 'ha parlato [forte]' - the participle is still an adjective, this early
        const afterAvere = before && avere.has(word(before)) && !hasPunct(before) && /[ts][oaie]$/.test(verb.normal)
        const isVerb = verb.tags.has('Verb') || (afterAvere && verb.tags.has('Adjective'))
        if (!isVerb || degree.has(word(verb))) {
          return
        }
        const isCopula = essere.has(word(verb)) || linking.has(word(verb)) || (verb.tags.has('Auxiliary') && !afterAvere) || avere.has(word(verb))
        // 'tiene [alto] il morale', 'ha reso [forte] la squadra' - it describes the thing after it
        const isLast = !next || hasPunct(term) || !(next.tags.has('Noun') || next.tags.has('Adjective') || next.tags.has('Determiner') || next.tags.has('Possessive')) || /^tutt[oaie]$/.test(word(next))
        // 'ha parlato forte' - but 'è diventato forte'
        const isCompound = (verb.tags.has('PastParticiple') || afterAvere) && !(before && avere.has(word(before)))
        if (!isCopula && isLast && !isCompound) {
          retag(term, 'Adverb', 'verb-forte')
        }
        return
      }
      // 'piange piano', 'va piano', 'piano piano' - quietly, slowly - but 'suona il piano'
      if (str === 'piano' && term.tags.has('Noun')) {
        const after = next && !hasPunct(term) ? next : null
        if (after && (afterPiano.has(word(after)) || after.tags.has('Noun') || after.tags.has('Adjective') || after.tags.has('Value'))) {
          return
        }
        const afterVerb = prev && !hasPunct(prev) && (prev.tags.has('Verb') || prev.tags.has('Adverb') || word(prev) === 'piano')
        const beforeVerb = !prev && after && (word(after) === 'piano' || after.tags.has('Verb'))
        if (afterVerb || beforeVerb) {
          retag(term, 'Adverb', 'verb-piano')
        }
      }
    })
  })
}
export default tagContext
