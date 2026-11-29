// a word that we do not know may be the plural of a noun that we do - 'lettere', 'collane', 'pesche'
// - this runs before the endings are looked at, where '-ere' is an infinitive, and '-che' an adjective

const has = (obj, k) => Object.prototype.hasOwnProperty.call(obj, k)
const isNoun = (tags) => [].concat(tags).some((tag) => tag === 'Noun' || tag === 'MaleNoun' || tag === 'FemaleNoun')

const nounPlural = function (terms, i, world) {
  const term = terms[i]
  const str = term.normal
  if (term.tags.size > 0 || term.implicit !== undefined || str.length < 5 || !/[ei]$/.test(str)) {
    return null
  }
  const lexicon = world.model.one.lexicon || {}
  const fromPlural = world.methods.two.transform.noun.fromPlural
  // an '-e' plural is feminine - 'le lettere' - and an '-i' plural is mostly masculine
  const genders = str.endsWith('e') ? ['f'] : ['m', 'f']
  for (let n = 0; n < genders.length; n += 1) {
    const singular = fromPlural(str, genders[n])
    if (singular && singular !== str && has(lexicon, singular) && isNoun(lexicon[singular])) {
      const tags = ['Noun', 'PluralNoun']
      const known = [].concat(lexicon[singular])
      if (genders[n] === 'f' && !known.includes('MaleNoun')) {
        tags.push('FemaleNoun')
      } else if (known.includes('MaleNoun') || (genders[n] === 'm' && singular.endsWith('o'))) {
        tags.push('MaleNoun')
      }
      world.methods.one.setTag([term], tags, world, false, '2-noun-plural')
      return true
    }
  }
  return null
}
export default nounPlural
