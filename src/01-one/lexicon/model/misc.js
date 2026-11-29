// words that the packed lexicon does not have
const first = ['FirstPerson', 'PresentTense']
const second = ['SecondPerson', 'PresentTense']
const third = ['ThirdPerson', 'PresentTense']
const thirdPlural = ['ThirdPersonPlural', 'PresentTense']

const misc = {
  // some '-ire' verbs are conjugated both ways - 'applaudisce' and 'applaude'
  // our model makes the '-isc-' forms, so these are the plain ones
  applaudo: first,
  applaudi: second,
  applaude: third,
  applaudono: thirdPlural,
  assorbo: first,
  assorbi: second,
  assorbe: third,
  assorbono: thirdPlural,
  inghiotto: first,
  inghiotti: second,
  inghiotte: third,
  inghiottono: thirdPlural,
}
export default misc
