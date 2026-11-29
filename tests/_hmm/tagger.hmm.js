import test from 'tape'
import nlp from '../_lib.js'
import { checkSpec } from 'compromise/shared'
nlp.plugin(checkSpec)
const here = '[hmm/tagger] '

// one sentence per line, with a base tag for each term - the expected tags, not the current ones
// - every verb is Vb (auxiliaries, infinitives and participles too), and a pronoun is a Noun (mi, si, lo, ci)
// - a possessive is Poss, and its article is a Det - 'la mia amica' is {Det,Poss,Noun}
// - an articulated preposition is one term, a Prep - 'del', 'nella', 'al', 'sul'
// - an elision splits - "l'amico" is {Det,Noun}, "nell'armadio" is {Prep,Det,Noun}, "c'è" is {Noun,Vb}
// - an enclitic pronoun stays in its verb - 'dammi', 'lavati' are one Vb
// - 'non' is Negative, and so are 'mai', 'neanche', 'nemmeno' and 'neppure'
// - 'fuori', 'dentro', 'avanti', 'giù' right after their verb are its Particle - 'mangeremo fuori' is {Vb,Particle}
// - 'vicino' and 'davanti' are Adv, before their 'a'
// - days, months, 'oggi', 'domani' and 'ieri' are Date. Numbers, and 'primo', are Val
//
// the 'level 2' section, of longer sentences, adds -
// - a partitive is a Det - 'dei pomodori', 'delle fragole' - but 'il letto dei miei genitori' is a Prep
// - a quantifier before its noun is a Det - 'molta acqua', 'troppi soldi', 'ogni giorno', 'tutta la casa'
// - a relative 'che' is a pronoun, so a Noun - 'la torta che hai preparato' - and a Conj after a verb or in a comparison
// - a relative 'dove' is an Adv - 'il negozio dove lavoro' - and 'quando', 'se', 'perché', 'mentre' are Conj
// - 'quello', 'tutti' and 'niente' standing alone are pronouns, so Noun. 'altro' before a noun is an Adj
const spec = `
`

test('tagger:', function (t) {
  nlp.assertSpec(t, spec, here)
  t.end()
})
