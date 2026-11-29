import test from 'tape'
import nlp from '../../_lib.js'
const here = '[tagger-context] '

// one match-term for each word of the sentence
test('words read by their context:', function (t) {
  const arr = [
    // a present passive, with a time or a place
    ['La cena è servita alle otto.', '#Determiner #Noun #Verb #PastParticiple #Preposition #Value'],
    ['La posta è consegnata ogni giorno.', '#Determiner #Noun #Verb #PastParticiple #Determiner #Noun'],
    ['Il pane è venduto in panetteria.', '#Determiner #Noun #Verb #PastParticiple #Preposition #Noun'],
    // .. but a state
    ['Il negozio è aperto ogni giorno.', '#Determiner #Noun #Verb #Adjective #Determiner #Noun'],
    ['La porta è chiusa oggi.', '#Determiner #Noun #Verb #Adjective #Date'],
    ['Sono impegnato domani.', '#Verb #Adjective #Date'],
    ['La cucina è pulita.', '#Determiner #Noun #Verb #Adjective'],
    // the passive of a compound tense
    ['Il libro è stato scritto nel 1990.', '#Determiner #Noun #Verb #Verb #PastParticiple #Preposition #Value'],
    // a participle after its noun
    ['Abbiamo comprato una macchina usata.', '#Verb #PastParticiple #Determiner #Noun #Adjective'],
    ['Il ragazzo ha mangiato la mela.', '#Determiner #Noun #Verb #PastParticiple #Determiner #Noun'],
    // a plural subject, before its verb
    ['Aiuti arrivano da tutto il mondo.', '#Noun #Verb #Preposition #Determiner #Determiner #Noun'],
    ['Mangi troppo.', '#Verb #Adverb'],
    // a possessive as a pronoun
    ['Il mio lavora e il tuo dorme.', '#Determiner #Possessive #Verb #Conjunction #Determiner #Possessive #Verb'],
    ['Il mio lavora in banca.', '#Determiner #Possessive #Verb #Preposition #Noun'],
    ['Il mio lavoro è difficile.', '#Determiner #Possessive #Noun #Verb #Adjective'],
    ['La mia domanda e la tua risposta.', '#Determiner #Possessive #Noun #Conjunction #Determiner #Possessive #Noun'],
    // 'verso' - toward, or i pour
    ['Verso il paese nel bosco.', '#Preposition #Determiner #Noun #Preposition #Noun'],
    ['Verso il latte in una tazza.', '#Verb #Determiner #Noun #Preposition #Determiner #Noun'],
    ['Verso le otto arriva il treno.', '#Preposition #Determiner #Value #Verb #Determiner #Noun'],
    // names
    ['Chiara è la risposta.', '#Person #Verb #Determiner #Noun'],
    ['Disse: "Mangia la minestra".', '#Verb #Verb #Determiner #Noun'],
    // prima, così, ora
    ['Prima mangia, poi dorme.', '#Adverb #Verb #Adverb #Verb'],
    ['Dovevi dirlo prima.', '#Verb #Verb #Adverb'],
    ['La prima volta.', '#Determiner #Ordinal #Noun'],
    ['Prima di cena leggo.', '#Conjunction #Conjunction #Noun #Verb'],
    ['Non è così difficile.', '#Negative #Verb #Adverb #Adjective'],
    ['È ora di andare.', '#Verb #Noun #Preposition #Verb'],
    ['Ora vado a casa.', '#Adverb #Verb #Preposition #Noun'],
    // an adjective that stands for a noun, and its verb
    ['La mia vicina porta fuori il cane.', '#Determiner #Possessive #Noun #Verb . #Determiner #Noun'],
    ['La vecchia porta di legno.', '#Determiner #Adjective #Noun #Preposition #Noun'],
    // two adjectives after a determiner
    ['Lei asciuga i piatti puliti.', '#Pronoun #Verb #Determiner #Noun #Adjective'],
    ['Un italiano simpatico.', '#Determiner #Noun #Adjective'],
    ['La bella italiana.', '#Determiner #Adjective #Noun'],
    ['I giovani italiani.', '#Determiner #Adjective #Noun'],
    // piano, forte
    ['Il bambino piange piano.', '#Determiner #Noun #Verb #Adverb'],
    ['Parla piano.', '#Verb #Adverb'],
    ['Lui suona il piano.', '#Pronoun #Verb #Determiner #Noun'],
    ['Il piano di lavoro.', '#Determiner #Noun #Preposition #Noun'],
    ['Il cane abbaia forte.', '#Determiner #Noun #Verb #Adverb'],
    ['Un vento forte soffia.', '#Determiner #Noun #Adjective #Verb'],
    ['È forte.', '#Verb #Adjective'],
    // bravo, nessuno
    ['Marco è stato bravo.', '#Person #Verb #Verb #Adjective'],
    ['Lui è un bravo medico.', '#Pronoun #Verb #Determiner #Adjective #Noun'],
    ['Bravo!', '#Expression'],
    ['Nessuno risponde al telefono.', '#Pronoun #Verb #Preposition #Noun'],
    // an '-oso' adjective that is not in the lexicon
    ['La strada è bagnata e scivolosa.', '#Determiner #Noun #Verb #Adjective #Conjunction #Adjective'],
  ]
  arr.forEach(function (a) {
    const [str, match] = a
    const doc = nlp(str)
    const tags = doc.json()[0].terms.map((term) => term.tags[0])
    t.equal(doc.has('^' + match + '$'), true, here + `'${str}' - ${tags.join(' ')}`)
  })
  t.end()
})

// one match-term for each word of the sentence
test('flat adverbs, bare demonstratives and negatives:', function (t) {
  const arr = [
    // an adjective that tells how, after a full verb
    ['Il cane corre veloce nel giardino.', '#Determiner #Noun #Verb #Adverb #Preposition #Noun'],
    ['Lavora sodo.', '#Verb #Adverb'],
    ["L'aereo vola alto.", '#Determiner #Noun #Verb #Adverb'],
    ['Cammina lento.', '#Verb #Adverb'],
    ['Parla più forte.', '#Verb #Adverb #Adverb'],
    // .. and after a compound tense
    ['Ha parlato forte.', '#Verb #PastParticiple #Adverb'],
    ['Hanno lavorato sodo tutto il giorno.', '#Verb #PastParticiple #Adverb #Determiner #Determiner #Noun'],
    // .. but not after 'to be', or a noun
    ['È veloce.', '#Verb #Adjective'],
    ['Sembra lento.', '#Verb #Adjective'],
    ['È diventato forte.', '#Verb #PastParticiple #Adjective'],
    ['Il muro è alto.', '#Determiner #Noun #Verb #Adjective'],
    ['Un treno veloce passa.', '#Determiner #Noun #Adjective #Verb'],
    ['Ha una voce forte.', '#Verb #Determiner #Noun #Adjective'],
    // a demonstrative that stands for its noun, before an adjective
    ['Questa giacca è più elegante di quella grigia.', '#Determiner #Noun #Verb #Adverb #Adjective #Preposition #Pronoun #Adjective'],
    ['Preferisco quelle rosse.', '#Verb #Pronoun #Adjective'],
    ['Voglio questa nuova.', '#Verb #Pronoun #Adjective'],
    // .. but not when its noun is there
    ['Quella casa grigia è vecchia.', '#Determiner #Noun #Adjective #Verb #Adjective'],
    ['Questa bella casa è nostra.', '#Determiner #Adjective #Noun #Verb #Pronoun'],
    // the words of negation
    ['Non viene mai.', '#Negative #Verb #Negative'],
    ['Non viene neanche lui.', '#Negative #Verb #Negative #Pronoun'],
    ['Non ho nemmeno un euro.', '#Negative #Verb #Negative #Determiner #Noun'],
  ]
  arr.forEach(function (a) {
    const [str, match] = a
    const doc = nlp(str)
    const tags = doc.json()[0].terms.map((term) => term.tags[0])
    t.equal(doc.has('^' + match + '$'), true, here + `'${str}' - ${tags.join(' ')}`)
  })
  t.end()
})
