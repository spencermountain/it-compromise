// rules for one word, by the word or tag on either side of it.
// '_' is our word - 'gli _ -> #Noun' means 'after the word "gli", tag this as a Noun'
// the syntax is in ./README.md
export default {
  // 'la [via] è stretta', 'in [via] Roma' - but 'e così via', 'vado via'
  via: ['(la|una|questa|quella|della|nella|sulla|dalla|alla|ogni|in|per|#Possessive) _ -> #Noun | #FemaleNoun | #Singular'],
  // 'gli [dei]' are the gods - not 'of the'
  dei: ['(gli|degli|agli|dagli|negli|sugli|quegli) _ -> #Noun | #MaleNoun | #PluralNoun'],

  // ==prepositions==
  // '[secondo] me', '[secondo] il giornale' - but 'il secondo giorno'
  secondo: ['_ (me|te|lui|lei|noi|voi|loro|il|lo|la|i|gli|le|l|#ProperNoun) -> !#Value | #Preposition'],
  // '[lungo] il fiume' - but 'un lungo viaggio'
  lungo: ['_ (il|lo|la|i|gli|le|l) -> #Preposition'],
  // '[sopra] il tavolo', '[sotto] il letto' - but 'vado sopra'
  'sopra|sotto|dentro|dietro|oltre': ['_ (il|lo|la|i|gli|le|l|un|uno|una|#Possessive) -> #Preposition'],

  // '[entro] venerdì', '[entro] la fine del mese' - but 'entro in casa'
  entro: ['_ (#Date|#Value|il|lo|la|i|gli|le|l|un|uno|una|domani|oggi|stasera|breve|quando) -> !#Verb | #Preposition'],
  // 'passa [attraverso] un bosco' - but 'Attraverso la strada'
  attraverso: ['(#Verb|#Noun|#Adjective|#Adverb) _ (il|lo|la|i|gli|le|l|un|uno|una|#Possessive) -> #Preposition'],

  // ==set phrases==
  // 'di [solito]', 'di [nuovo]'
  'solito|nuovo|recente|rado': ['di _ -> #Adverb'],
  // 'senza [dubbio]', 'un [dubbio]'
  dubbio: ['(senza|in|un|il|alcun|nessun|ogni) _ -> #Noun'],

  // 'due anni [fa]', 'tempo [fa]' is 'ago' - but 'lui fa il medico'
  fa: ['(anno|anni|mese|mesi|giorno|giorni|settimana|settimane|ora|ore|minuti|secoli|tempo|poco|molto) _ -> #Adverb'],
  // '[piano] piano'
  piano: ['_ piano -> #Adverb'],
  // 'il [solo] modo' - but 'non solo lui'
  'solo|sola|soli': ['(il|lo|la|i|gli|le|un|una|l) _ #Noun -> #Adjective'],
  // 'in [quanto] studente' - but 'quanto costa?'
  quanto: ['in _ -> #Conjunction'],
  // 'il [bene] comune' - but 'sto bene'
  bene: ['(il|un|del|al|ogni|suo|mio|tuo|nostro) _ -> #Noun'],
  // 'il [perché] non importa'
  perché: ['(il|un) _ -> #Noun'],
  // 'un tessuto [fino]' - but 'fino a domani'
  fino: ['#Noun _ $ -> #Adjective'],
}
