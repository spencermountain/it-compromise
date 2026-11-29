import test from 'tape'
import nlp from '../../_lib.js'
const here = '[tagger-noun-phrase] '

// one match-term for each word of the sentence
test('longer sentences:', function (t) {
  const arr = [
    // a relative 'che' is a pronoun
    ['Il bambino che piange ha fame.', '#Determiner #Noun #Pronoun #Verb #Verb #Noun'],
    ['La macchina che ho comprato consuma poco.', '#Determiner #Noun #Pronoun #Verb #Verb #Verb #Adverb'],
    ['Quello che dici è vero.', '#Pronoun #Pronoun #Verb #Verb #Adjective'],
    ['La casa, che è grande, costa molto.', '#Determiner #Noun #Pronoun #Verb #Adjective #Verb #Adverb'],
    ['So che il libro che hai letto è bello.', '#Verb #Conjunction #Determiner #Noun #Pronoun #Verb #Verb #Verb #Adjective'],
    // .. but not after a verb, a noun that takes a clause, or in a comparison
    ['Penso che Maria abbia ragione.', '#Verb #Conjunction #Noun #Verb #Noun'],
    ['Ho detto a Maria che vengo domani.', '#Verb #Verb #Preposition #Noun #Conjunction #Verb #Date'],
    ['Il fatto che piove non mi piace.', '#Determiner #Noun #Conjunction #Verb #Negative #Pronoun #Verb'],
    ['Ho paura che sia tardi.', '#Verb #Noun #Conjunction #Verb #Adverb'],
    ['Ho più libri che quaderni.', '#Verb #Adverb #Noun #Conjunction #Noun'],
    ['È più alto che largo.', '#Verb #Adverb #Adjective #Conjunction #Adjective'],

    // an adjective after its noun
    ['Mi piace la musica classica.', '#Pronoun #Verb #Determiner #Noun #Adjective'],
    ['Abito vicino a un giardino pubblico.', '#Verb #Adverb #Preposition #Determiner #Noun #Adjective'],
    ['Ho comprato delle arance dolci.', '#Verb #Verb #Determiner #Noun #Adjective'],
    ['Ha gli occhi azzurri e i capelli ricci.', '#Verb #Determiner #Noun #Adjective #Conjunction #Determiner #Noun #Adjective'],
    ['Le camicie stirate sono qui.', '#Determiner #Noun #Adjective #Verb #Adverb'],
    ['Un film interessante vince il premio.', '#Determiner #Noun #Adjective #Verb #Determiner #Noun'],
    ['Il cielo era limpido.', '#Determiner #Noun #Verb #Adjective'],
    // .. and the nouns that an ending was taking
    ['Scrive lunghe lettere.', '#Verb #Adjective #Noun'],
    ['Vende collane e orecchini.', '#Verb #Noun #Conjunction #Noun'],
    ['Aspetto in fondo alla strada.', '#Verb #Preposition #Noun #Preposition #Noun'],
    ['Il professore che insegna chimica è severo.', '#Determiner #Noun #Pronoun #Verb #Noun #Verb #Adjective'],
    ['Ho un compito di matematica.', '#Verb #Determiner #Noun #Preposition #Noun'],

    // an article, not an object-pronoun
    ['La maestra ci spiega la lezione.', '#Determiner #Noun #Pronoun #Verb #Determiner #Noun'],
    ['Dopo la corsa, bevo molta acqua.', '#Preposition #Determiner #Noun #Verb #Determiner #Noun'],
    ['Risponde a tutte le telefonate.', '#Verb #Preposition #Determiner #Determiner #Noun'],
    ["L'idraulico arriverà domani mattina con gli attrezzi.", '#Determiner #Noun #Verb #Date #Noun #Preposition #Determiner #Noun'],
    // .. but
    ['Le offre un caffè.', '#Pronoun #Verb #Determiner #Noun'],
    ['Lo vede la sera.', '#Pronoun #Verb #Determiner #Noun'],

    // the verb of a clause
    ['Il negozio dove lavoro chiude tardi.', '#Determiner #Noun #Adverb #Verb #Verb #Adverb'],
    ['Se studi molto, impari presto.', '#Conjunction #Verb #Adverb #Verb #Adverb'],
    ['La strada che porta al mare è lunga.', '#Determiner #Noun #Pronoun #Verb #Preposition #Noun #Verb #Adjective'],
    ['La zia che cucina bene abita a Napoli.', '#Determiner #Noun #Pronoun #Verb #Adverb #Verb #Preposition #Noun'],
    ["L'autista guida tutto il giorno e riposa la sera.", '#Determiner #Noun #Verb #Determiner #Determiner #Noun #Conjunction #Verb #Determiner #Noun'],
    ['Lo scrittore che ha vinto il premio vive a Torino.', '#Determiner #Noun #Pronoun #Verb #Verb #Determiner #Noun #Verb #Preposition #Noun'],
    // .. but
    ['Che lavoro fai?', '#QuestionWord #Noun #Verb'],
    ['Non so che lavoro fa.', '#Negative #Verb #Conjunction #Noun #Verb'],
    ['Che bello!', '#Expression #Expression'],
    ['Lavoro e studio insieme.', '#Noun #Conjunction #Noun #Adverb'],
    ['Pane, burro e marmellata sono sul tavolo.', '#Noun #Noun #Conjunction #Noun #Verb #Preposition #Noun'],

    // 'di' + article - 'of the', or 'some'
    ['Il cane dei vicini abbaia sempre.', '#Determiner #Noun #Preposition #Noun #Verb #Adverb'],
    ['Il prezzo delle case è alto.', '#Determiner #Noun #Preposition #Noun #Verb #Adjective'],
    ['Uno dei ragazzi è partito.', 'uno #Preposition #Noun #Verb #Verb'],
    ['Si occupa dei bambini.', '#Pronoun #Verb #Preposition #Noun'],
    ['Parlo del film con gli amici.', '#Verb #Preposition #Noun #Preposition #Determiner #Noun'],
    ['Prima della cena leggo.', 'prima #Preposition #Noun #Verb'],
    ['Ho comprato delle scarpe e dei guanti.', '#Verb #Verb #Determiner #Noun #Conjunction #Determiner #Noun'],
    ['Ci sono delle mele sul tavolo.', '#Pronoun #Verb #Determiner #Noun #Preposition #Noun'],
    ['Mangio del pane e bevo del vino.', '#Verb #Determiner #Noun #Conjunction #Verb #Determiner #Noun'],
    ['Dei bambini giocano in strada.', '#Determiner #Noun #Verb #Preposition #Noun'],

    // prepositions
    ['Torno entro le otto.', '#Verb #Preposition #Determiner #Value'],
    ['Io entro in casa.', '#Pronoun #Verb #Preposition #Noun'],
    ['Il fiume passa attraverso la città.', '#Determiner #Noun #Verb #Preposition #Determiner #Noun'],
    ['Il gatto dorme sotto il tavolo.', '#Determiner #Noun #Verb #Preposition #Determiner #Noun'],
    ['Marco lavora presso una banca.', '#Noun #Verb #Preposition #Determiner #Noun'],

    // quantifiers, and words that stand alone
    ['Ho molto tempo libero.', '#Verb #Determiner #Noun #Adjective'],
    ['Mangia troppo zucchero.', '#Verb #Determiner #Noun'],
    ['Sto molto bene.', '#Verb #Adverb #Adverb'],
    ['È molto caro.', '#Verb #Adverb #Adjective'],
    ['Preferisco questa.', '#Verb #Pronoun'],
    ['Questa casa è bella.', '#Determiner #Noun #Verb #Adjective'],
    ['Lo sanno tutti.', '#Pronoun #Verb #Pronoun'],
    ['Tutti i giorni vado a scuola.', '#Determiner #Determiner #Noun #Verb #Preposition #Noun'],
    ["Non c'è niente da fare.", '#Negative #Pronoun #Verb #Pronoun #Preposition #Verb'],
    ['Niente zucchero, grazie.', '#Negative #Noun #Expression'],
    ['Ho visto un altro film.', '#Verb #Verb #Determiner #Adjective #Noun'],
    ['Gli altri sono partiti.', '#Determiner #Pronoun #Verb #Verb'],

    // 'male', and 'anche'
    ['Ho dormito male.', '#Verb #Verb #Adverb'],
    ['Il male esiste.', '#Determiner #Noun #Verb'],
    ['Compro anche i guanti.', '#Verb #Adverb #Determiner #Noun'],
  ]
  arr.forEach(function (a) {
    const [str, match] = a
    const doc = nlp(str)
    const tags = doc.json()[0].terms.map((term) => term.tags[0])
    t.equal(doc.has('^' + match + '$'), true, here + `'${str}' - ${tags.join(' ')}`)
  })
  t.end()
})
