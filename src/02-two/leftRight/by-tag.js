// rules for any word that has this tag, by the word or tag on either side of it.
// '_' is our word - 'una _ -> #FemaleNoun' means 'after the word "una", tag this as a FemaleNoun'
// the syntax is in ./README.md
export default {
  '#Noun': [
    // gender from the indefinite article - 'una [lezione]', 'un [libro]'
    'una _ -> #FemaleNoun',
    '(un|uno) _ -> #MaleNoun',
  ],

  '#Infinitive': [
    // 'è mio [dovere]', 'il tuo [potere]' - an infinitive after a possessive is a noun
    '(mio|tuo|suo|nostro|vostro|loro) _ -> #Noun',
  ],
}
