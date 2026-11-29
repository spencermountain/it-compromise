// lines that have been fixed, moved here from tests/_hmm/tagger.hmm.js by `pnpm spec:promote`
import test from 'tape'
import nlp from '../../_lib.js'
import { checkSpec } from 'compromise/shared'
nlp.plugin(checkSpec)
const here = '[tagger/spec] '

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
# at home
Mi sveglio alle sette. {Noun,Vb,Prep,Val} # I wake up at seven.
Faccio la doccia ogni mattina. {Vb,Det,Noun,Det,Noun} # I take a shower every morning.
La cucina è pulita. {Det,Noun,Vb,Adj} # The kitchen is clean.
Il salotto è molto grande. {Det,Noun,Vb,Adv,Adj} # The living room is very big.
Chiudo la finestra. {Vb,Det,Noun} # I close the window.
Il mio letto è comodo. {Det,Poss,Noun,Vb,Adj} # My bed is comfortable.
Lei pulisce il bagno. {Noun,Vb,Det,Noun} # She cleans the bathroom.
Guardiamo la televisione la sera. {Vb,Det,Noun,Det,Noun} # We watch television in the evening.
Il gatto dorme sul divano. {Det,Noun,Vb,Prep,Noun} # The cat sleeps on the couch.
Lavo i piatti dopo cena. {Vb,Det,Noun,Prep,Noun} # I wash the dishes after dinner.
Lui accende la lampada. {Noun,Vb,Det,Noun} # He turns on the lamp.
Le chiavi sono sul tavolo. {Det,Noun,Vb,Prep,Noun} # The keys are on the table.
La nonna annaffia le piante. {Det,Noun,Vb,Det,Noun} # Grandma waters the plants.
La sveglia suona troppo presto. {Det,Noun,Vb,Adv,Adv} # The alarm clock rings too early.
Dormiamo bene qui. {Vb,Adv,Adv} # We sleep well here.
Metto i vestiti nell'armadio. {Vb,Det,Noun,Prep,Det,Noun} # I put the clothes in the wardrobe.
La porta è aperta. {Det,Noun,Vb,Adj} # The door is open.
Il giardino è piccolo ma bello. {Det,Noun,Vb,Adj,Conj,Adj} # The garden is small but beautiful.
Mi lavo i capelli. {Noun,Vb,Det,Noun} # I wash my hair.
Si lava i denti. {Noun,Vb,Det,Noun} # He brushes his teeth.
Lei si veste in fretta. {Noun,Noun,Vb,Prep,Noun} # She gets dressed in a hurry.
Mangiamo in cucina. {Vb,Prep,Noun} # We eat in the kitchen.
Il frigorifero è vuoto. {Det,Noun,Vb,Adj} # The fridge is empty.
Le pareti sono bianche. {Det,Noun,Vb,Adj} # The walls are white.
Il divano è nuovo. {Det,Noun,Vb,Adj} # The couch is new.
Passo l'aspirapolvere. {Vb,Det,Noun} # I vacuum.
Rifaccio il letto ogni giorno. {Vb,Det,Noun,Det,Noun} # I make the bed every day.
Il riscaldamento funziona bene. {Det,Noun,Vb,Adv} # The heating works well.
Spengo la luce. {Vb,Det,Noun} # I turn off the light.
Affittiamo un appartamento. {Vb,Det,Noun} # We rent an apartment.
La scala è stretta. {Det,Noun,Vb,Adj} # The staircase is narrow.
Il vicino bussa alla porta. {Det,Noun,Vb,Prep,Noun} # The neighbour knocks on the door.
Mio padre ripara il rubinetto. {Poss,Noun,Vb,Det,Noun} # My father fixes the tap.
Vado a letto tardi. {Vb,Prep,Noun,Adv} # I go to bed late.
Le tende sono verdi. {Det,Noun,Vb,Adj} # The curtains are green.

# food and cooking
Taglio le cipolle. {Vb,Det,Noun} # I chop the onions.
La mamma prepara la zuppa. {Det,Noun,Vb,Det,Noun} # Mom makes the soup.
Il pane è fresco. {Det,Noun,Vb,Adj} # The bread is fresh.
Beviamo un succo d'arancia. {Vb,Det,Noun,Prep,Noun} # We drink an orange juice.
Aggiungo il sale. {Vb,Det,Noun} # I add the salt.
La minestra è troppo calda. {Det,Noun,Vb,Adv,Adj} # The soup is too hot.
Ti piace il cioccolato. {Noun,Vb,Det,Noun} # You like chocolate.
I pomodori sono maturi. {Det,Noun,Vb,Adj} # The tomatoes are ripe.
Lei mangia un'insalata verde. {Noun,Vb,Det,Noun,Adj} # She eats a green salad.
Questo formaggio è ottimo. {Det,Noun,Vb,Adj} # This cheese is excellent.
Ordiniamo una pizza. {Vb,Det,Noun} # We order a pizza.
Il cameriere porta il menù. {Det,Noun,Vb,Det,Noun} # The waiter brings the menu.
Mescolo la farina e lo zucchero. {Vb,Det,Noun,Conj,Det,Noun} # I mix the flour and the sugar.
Il forno è caldo. {Det,Noun,Vb,Adj} # The oven is hot.
Assaggiano il vino rosso. {Vb,Det,Noun,Adj} # They taste the red wine.
La carne cuoce lentamente. {Det,Noun,Vb,Adv} # The meat cooks slowly.
Bevo il caffè senza zucchero. {Vb,Det,Noun,Prep,Noun} # I drink coffee without sugar.
Lei compra la frutta al mercato. {Noun,Vb,Det,Noun,Prep,Noun} # She buys fruit at the market.
Il pranzo era delizioso. {Det,Noun,Vb,Adj} # The lunch was delicious.
I bambini hanno fame. {Det,Noun,Vb,Noun} # The children are hungry.
Sbuccio le patate. {Vb,Det,Noun} # I peel the potatoes.
Il burro si scioglie nella padella. {Det,Noun,Noun,Vb,Prep,Noun} # The butter melts in the pan.
Preferisco il pesce. {Vb,Det,Noun} # I prefer fish.
Il fornaio vende il pane. {Det,Noun,Vb,Det,Noun} # The baker sells bread.
I bambini adorano il gelato. {Det,Noun,Vb,Det,Noun} # The children love ice cream.
Verso il latte in una tazza. {Vb,Det,Noun,Prep,Det,Noun} # I pour the milk into a cup.
Il riso è pronto. {Det,Noun,Vb,Adj} # The rice is ready.
Ceniamo alle otto. {Vb,Prep,Val} # We have dinner at eight.
Apparecchio la tavola. {Vb,Det,Noun} # I set the table.
Lui mangia troppo velocemente. {Noun,Vb,Adv,Adv} # He eats too fast.
Bevo un bicchiere di latte. {Vb,Det,Noun,Prep,Noun} # I drink a glass of milk.
Il ristorante è pieno. {Det,Noun,Vb,Adj} # The restaurant is full.
Dividiamo un dolce. {Vb,Det,Noun} # We share a dessert.
Il tè è ancora caldo. {Det,Noun,Vb,Adv,Adj} # The tea is still hot.
La salsa è troppo salata. {Det,Noun,Vb,Adv,Adj} # The sauce is too salty.

# work
Lavoro in un ufficio. {Vb,Prep,Det,Noun} # I work in an office.
Lei spedisce una lettera. {Noun,Vb,Det,Noun} # She sends a letter.
Il direttore firma il contratto. {Det,Noun,Vb,Det,Noun} # The director signs the contract.
Abbiamo una riunione importante. {Vb,Det,Noun,Adj} # We have an important meeting.
La segretaria stampa il documento. {Det,Noun,Vb,Det,Noun} # The secretary prints the document.
Scrivo una relazione. {Vb,Det,Noun} # I write a report.
Gli impiegati arrivano presto. {Det,Noun,Vb,Adv} # The employees arrive early.
Il mio collega è malato. {Det,Poss,Noun,Vb,Adj} # My colleague is sick.
Cerca un nuovo lavoro. {Vb,Det,Adj,Noun} # She is looking for a new job.
L'azienda assume dieci persone. {Det,Noun,Vb,Val,Noun} # The company is hiring ten people.
Finisco questo progetto domani. {Vb,Det,Noun,Date} # I finish this project tomorrow.
Il cliente aspetta una risposta. {Det,Noun,Vb,Det,Noun} # The customer is waiting for an answer.
Firmiamo i documenti. {Vb,Det,Noun} # We sign the documents.
Guadagna un buono stipendio. {Vb,Det,Adj,Noun} # He earns a good salary.
Il computer è rotto. {Det,Noun,Vb,Adj} # The computer is broken.
Lei dirige una piccola squadra. {Noun,Vb,Det,Adj,Noun} # She leads a small team.
Facciamo una pausa. {Vb,Det,Noun} # We take a break.
Il capo parla con gli operai. {Det,Noun,Vb,Prep,Det,Noun} # The boss talks with the workers.
La fabbrica produce automobili. {Det,Noun,Vb,Noun} # The factory makes cars.
Ho un colloquio lunedì. {Vb,Det,Noun,Date} # I have an interview on Monday.
Lavoriamo molto questa settimana. {Vb,Adv,Det,Noun} # We are working a lot this week.
Il postino consegna la posta. {Det,Noun,Vb,Det,Noun} # The mail carrier delivers the mail.
L'infermiera cura i malati. {Det,Noun,Vb,Det,Noun} # The nurse cares for the sick.
Il panettiere si alza molto presto. {Det,Noun,Noun,Vb,Adv,Adv} # The baker gets up very early.
Costruiscono un palazzo. {Vb,Det,Noun} # They are building an apartment block.
La giornalista fa una domanda. {Det,Noun,Vb,Det,Noun} # The journalist asks a question.
Il meccanico ripara il motore. {Det,Noun,Vb,Det,Noun} # The mechanic fixes the engine.
Divido l'ufficio con Giulia. {Vb,Det,Noun,Prep,Noun} # I share the office with Giulia.
L'avvocato difende il suo cliente. {Det,Noun,Vb,Det,Poss,Noun} # The lawyer defends his client.
Il pompiere spegne il fuoco. {Det,Noun,Vb,Det,Noun} # The firefighter puts out the fire.

# school
Lo studente apre il quaderno. {Det,Noun,Vb,Det,Noun} # The student opens the notebook.
La maestra scrive alla lavagna. {Det,Noun,Vb,Prep,Noun} # The teacher writes on the board.
Impariamo una canzone. {Vb,Det,Noun} # We are learning a song.
Faccio i compiti. {Vb,Det,Noun} # I do my homework.
La lezione comincia presto. {Det,Noun,Vb,Adv} # The lesson starts early.
Gli alunni alzano la mano. {Det,Noun,Vb,Det,Noun} # The pupils raise their hands.
Lei studia medicina. {Noun,Vb,Noun} # She studies medicine.
Leggo un capitolo ogni sera. {Vb,Det,Noun,Det,Noun} # I read a chapter every evening.
L'esame è facile. {Det,Noun,Vb,Adj} # The exam is easy.
Dimentica sempre la penna. {Vb,Adv,Det,Noun} # He always forgets his pen.
La biblioteca è silenziosa. {Det,Noun,Vb,Adj} # The library is quiet.
Ripassiamo la lezione. {Vb,Det,Noun} # We review the lesson.
Il professore corregge i compiti. {Det,Noun,Vb,Det,Noun} # The teacher marks the homework.
Capisco la regola. {Vb,Det,Noun} # I understand the rule.
I bambini disegnano un albero. {Det,Noun,Vb,Det,Noun} # The children draw a tree.
Lei recita una poesia. {Noun,Vb,Det,Noun} # She recites a poem.
Mio figlio impara a leggere. {Poss,Noun,Vb,Prep,Vb} # My son is learning to read.
La campanella suona a mezzogiorno. {Det,Noun,Vb,Prep,Noun} # The bell rings at noon.
Giocano nel cortile. {Vb,Prep,Noun} # They play in the schoolyard.
Cerco una parola nel dizionario. {Vb,Det,Noun,Prep,Noun} # I look up a word in the dictionary.
La scuola è chiusa in agosto. {Det,Noun,Vb,Adj,Prep,Date} # The school is closed in August.
Mia figlia ama la matematica. {Poss,Noun,Vb,Det,Noun} # My daughter loves mathematics.
Il preside accoglie i genitori. {Det,Noun,Vb,Det,Noun} # The principal welcomes the parents.
Ascoltiamo una storia. {Vb,Det,Noun} # We listen to a story.
Lui fa una buona domanda. {Noun,Vb,Det,Adj,Noun} # He asks a good question.
La studentessa prende appunti. {Det,Noun,Vb,Noun} # The student takes notes.
Marco supera l'esame. {Noun,Vb,Det,Noun} # Marco passes the exam.
La lezione è lunga e difficile. {Det,Noun,Vb,Adj,Conj,Adj} # The lesson is long and difficult.
Le matite sono nell'astuccio. {Det,Noun,Vb,Prep,Det,Noun} # The pencils are in the pencil case.
Lei parla tre lingue. {Noun,Vb,Val,Noun} # She speaks three languages.

# travel and transport
Prendiamo il treno per Milano. {Vb,Det,Noun,Prep,Noun} # We take the train to Milan.
L'aereo decolla a mezzogiorno. {Det,Noun,Vb,Prep,Noun} # The plane takes off at noon.
Compro un biglietto. {Vb,Det,Noun} # I buy a ticket.
L'autobus è in ritardo. {Det,Noun,Vb,Prep,Noun} # The bus is late.
Prenoto una camera. {Vb,Det,Noun} # I book a room.
Guida una vecchia macchina. {Vb,Det,Adj,Noun} # He drives an old car.
I turisti visitano la cattedrale. {Det,Noun,Vb,Det,Noun} # The tourists visit the cathedral.
Porto una valigia pesante. {Vb,Det,Noun,Adj} # I carry a heavy suitcase.
La nave lascia il porto. {Det,Noun,Vb,Det,Noun} # The ship leaves the harbour.
Attraversiamo il confine. {Vb,Det,Noun} # We cross the border.
La strada è lunga. {Det,Noun,Vb,Adj} # The road is long.
Noleggiano le biciclette. {Vb,Det,Noun} # They rent bikes.
Cerco la stazione. {Vb,Det,Noun} # I am looking for the station.
L'albergo è vicino alla spiaggia. {Det,Noun,Vb,Adv,Prep,Noun} # The hotel is near the beach.
L'autista aspetta davanti alla porta. {Det,Noun,Vb,Adv,Prep,Noun} # The driver waits in front of the door.
Camminiamo verso il paese. {Vb,Prep,Det,Noun} # We walk toward the village.
Mostro il passaporto. {Vb,Det,Noun} # I show my passport.
Il volo dura due ore. {Det,Noun,Vb,Val,Noun} # The flight lasts two hours.
Lei prende un taxi. {Noun,Vb,Det,Noun} # She takes a taxi.
I viaggiatori aspettano sul binario. {Det,Noun,Vb,Prep,Noun} # The travellers wait on the platform.
Lui parcheggia la macchina. {Noun,Vb,Det,Noun} # He parks the car.
La mappa è nella mia borsa. {Det,Noun,Vb,Prep,Poss,Noun} # The map is in my bag.
La guida parla inglese. {Det,Noun,Vb,Noun} # The guide speaks English.
Visito Roma a giugno. {Vb,Noun,Prep,Date} # I am visiting Rome in June.
Il camion blocca la strada. {Det,Noun,Vb,Det,Noun} # The truck is blocking the road.
Arrivano a Napoli questa sera. {Vb,Prep,Noun,Det,Noun} # They arrive in Naples this evening.
Scendo alla prossima fermata. {Vb,Prep,Adj,Noun} # I get off at the next stop.
Il pilota saluta i passeggeri. {Det,Noun,Vb,Det,Noun} # The pilot greets the passengers.
Il viaggio è faticoso. {Det,Noun,Vb,Adj} # The trip is tiring.
Dormiamo in una tenda. {Vb,Prep,Det,Noun} # We sleep in a tent.

# weather and nature
Nevica da questa mattina. {Vb,Prep,Det,Noun} # It has been snowing since this morning.
Il cielo è azzurro. {Det,Noun,Vb,Adj} # The sky is blue.
Le nuvole sono grigie. {Det,Noun,Vb,Adj} # The clouds are grey.
Il vento è freddo. {Det,Noun,Vb,Adj} # The wind is cold.
La pioggia cade sul tetto. {Det,Noun,Vb,Prep,Noun} # The rain falls on the roof.
Oggi fa bel tempo. {Date,Vb,Adj,Noun} # The weather is nice today.
Il temporale si avvicina. {Det,Noun,Noun,Vb} # The storm is approaching.
La luna brilla nel cielo. {Det,Noun,Vb,Prep,Noun} # The moon shines in the sky.
Le foglie cadono in autunno. {Det,Noun,Vb,Prep,Noun} # The leaves fall in autumn.
Il sole sorge presto. {Det,Noun,Vb,Adv} # The sun rises early.
Il fiume scorre verso il mare. {Det,Noun,Vb,Prep,Det,Noun} # The river flows toward the sea.
Le montagne sono alte. {Det,Noun,Vb,Adj} # The mountains are high.
Un uccello vola nel cielo. {Det,Noun,Vb,Prep,Noun} # A bird flies in the sky.
Il bosco è buio. {Det,Noun,Vb,Adj} # The woods are dark.
Le stelle brillano di notte. {Det,Noun,Vb,Prep,Noun} # The stars shine at night.
Luglio è un mese caldo. {Date,Vb,Det,Noun,Adj} # July is a hot month.
Le api amano i fiori. {Det,Noun,Vb,Det,Noun} # Bees love flowers.
Il giardiniere pianta le rose. {Det,Noun,Vb,Det,Noun} # The gardener plants the roses.
L'erba è bagnata. {Det,Noun,Vb,Adj} # The grass is wet.
Il mare è calmo questa mattina. {Det,Noun,Vb,Adj,Det,Noun} # The sea is calm this morning.
Le mucche dormono nel prato. {Det,Noun,Vb,Prep,Noun} # The cows sleep in the meadow.
Uno scoiattolo sale sul ramo. {Det,Noun,Vb,Prep,Noun} # A squirrel climbs onto the branch.
La nebbia nasconde la strada. {Det,Noun,Vb,Det,Noun} # The fog hides the road.
La tempesta arriva domani. {Det,Noun,Vb,Date} # The storm arrives tomorrow.
I pesci nuotano nel fiume. {Det,Noun,Vb,Prep,Noun} # The fish swim in the river.
La neve copre i campi. {Det,Noun,Vb,Det,Noun} # The snow covers the fields.
Gli alberi perdono le foglie. {Det,Noun,Vb,Det,Noun} # The trees lose their leaves.
La volpe attraversa il sentiero. {Det,Noun,Vb,Det,Noun} # The fox crosses the path.
L'inverno è lungo qui. {Det,Noun,Vb,Adj,Adv} # Winter is long here.
Il contadino nutre le galline. {Det,Noun,Vb,Det,Noun} # The farmer feeds the hens.

# health and the body
Ho la febbre alta. {Vb,Det,Noun,Adj} # I have a high fever.
Il medico visita il paziente. {Det,Noun,Vb,Det,Noun} # The doctor examines the patient.
Lei prende le medicine. {Noun,Vb,Det,Noun} # She takes her medicine.
Lui tossisce molto. {Noun,Vb,Adv} # He coughs a lot.
Il mio ginocchio è gonfio. {Det,Poss,Noun,Vb,Adj} # My knee is swollen.
Devi riposare. {Vb,Vb} # You must rest.
Il dentista cura un dente. {Det,Noun,Vb,Det,Noun} # The dentist treats a tooth.
Camminiamo ogni giorno. {Vb,Det,Noun} # We walk every day.
La farmacia è aperta. {Det,Noun,Vb,Adj} # The pharmacy is open.
Lei si sente meglio. {Noun,Noun,Vb,Adv} # She feels better.
Ha un braccio rotto. {Vb,Det,Noun,Adj} # He has a broken arm.
I bambini sono malati. {Det,Noun,Vb,Adj} # The children are sick.
Bevo acqua fresca. {Vb,Noun,Adj} # I drink cool water.
Il malato resta a letto. {Det,Noun,Vb,Prep,Noun} # The patient stays in bed.
Corre tutte le mattine. {Vb,Det,Det,Noun} # She runs every morning.
I miei occhi sono stanchi. {Det,Poss,Noun,Vb,Adj} # My eyes are tired.
Il chirurgo opera domani. {Det,Noun,Vb,Date} # The surgeon operates tomorrow.
Respiro lentamente. {Vb,Adv} # I breathe slowly.
Porta gli occhiali rotondi. {Vb,Det,Noun,Adj} # He wears round glasses.
Il dottore scrive una ricetta. {Det,Noun,Vb,Det,Noun} # The doctor writes a prescription.
Chiamiamo un'ambulanza. {Vb,Det,Noun} # We call an ambulance.
L'ospedale è moderno. {Det,Noun,Vb,Adj} # The hospital is modern.
Lei ha i capelli lunghi. {Noun,Vb,Det,Noun,Adj} # She has long hair.
Mi lavo le mani. {Noun,Vb,Det,Noun} # I wash my hands.
Il neonato piange di notte. {Det,Noun,Vb,Prep,Noun} # The newborn cries at night.

# shopping and money
Provo una giacca nera. {Vb,Det,Noun,Adj} # I try on a black jacket.
Il negozio apre alle nove. {Det,Noun,Vb,Prep,Val} # The store opens at nine.
Pago con la carta. {Vb,Prep,Det,Noun} # I pay by card.
Questi pantaloni sono troppo piccoli. {Det,Noun,Vb,Adv,Adj} # These pants are too small.
Compriamo un regalo per Luca. {Vb,Det,Noun,Prep,Noun} # We are buying a gift for Luca.
Il commesso è gentile. {Det,Noun,Vb,Adj} # The salesman is kind.
I prezzi aumentano ogni anno. {Det,Noun,Vb,Det,Noun} # Prices go up every year.
Cerco una camicia bianca. {Vb,Det,Noun,Adj} # I am looking for a white shirt.
Lui conta i soldi. {Noun,Vb,Det,Noun} # He counts the money.
La cassiera dà il resto. {Det,Noun,Vb,Det,Noun} # The cashier gives the change.
Questo orologio costa cento euro. {Det,Noun,Vb,Val,Noun} # This watch costs a hundred euros.
Voglio questo cappotto grigio. {Vb,Det,Noun,Adj} # I want this grey coat.
Il mercato è pieno di gente. {Det,Noun,Vb,Adj,Prep,Noun} # The market is full of people.
Lei spende troppo. {Noun,Vb,Adv} # She spends too much.
Confrontiamo i prezzi. {Vb,Det,Noun} # We compare the prices.
La borsa è molto pesante. {Det,Noun,Vb,Adv,Adj} # The bag is very heavy.
Vendono la loro casa. {Vb,Det,Poss,Noun} # They are selling their house.
La banca chiude a mezzogiorno. {Det,Noun,Vb,Prep,Noun} # The bank closes at noon.
Risparmio per un viaggio. {Vb,Prep,Det,Noun} # I am saving for a trip.
Il cliente chiede uno sconto. {Det,Noun,Vb,Det,Noun} # The customer asks for a discount.
Questi stivali sono cari. {Det,Noun,Vb,Adj} # These boots are expensive.
Indosso un maglione caldo. {Vb,Det,Noun,Adj} # I am wearing a warm sweater.
La gioielleria vende anelli. {Det,Noun,Vb,Noun} # The jewellery shop sells rings.
Paolo compra due biglietti. {Noun,Vb,Val,Noun} # Paolo buys two tickets.
I saldi cominciano domani. {Det,Noun,Vb,Date} # The sales start tomorrow.
Lei sceglie un vestito lungo. {Noun,Vb,Det,Noun,Adj} # She picks a long dress.
Il libraio consiglia un romanzo. {Det,Noun,Vb,Det,Noun} # The bookseller recommends a novel.
Paghiamo l'affitto. {Vb,Det,Noun} # We pay the rent.
Questo libro costa dieci euro. {Det,Noun,Vb,Val,Noun} # This book costs ten euros.
Il conto è alto. {Det,Noun,Vb,Adj} # The bill is high.

# family and people
Mia sorella ha due figli. {Poss,Noun,Vb,Val,Noun} # My sister has two children.
Mio zio abita in campagna. {Poss,Noun,Vb,Prep,Noun} # My uncle lives in the countryside.
I miei cugini arrivano sabato. {Det,Poss,Noun,Vb,Date} # My cousins arrive on Saturday.
Sua zia è molto simpatica. {Poss,Noun,Vb,Adv,Adj} # His aunt is very nice.
Il bambino sorride alla mamma. {Det,Noun,Vb,Prep,Noun} # The child smiles at his mom.
I nostri genitori sono orgogliosi. {Det,Poss,Noun,Vb,Adj} # Our parents are proud.
Tuo fratello è più giovane. {Poss,Noun,Vb,Adv,Adj} # Your brother is younger.
Lei assomiglia a suo padre. {Noun,Vb,Prep,Poss,Noun} # She looks like her father.
Si sposano a maggio. {Noun,Vb,Prep,Date} # They are getting married in May.
Mio marito cucina bene. {Poss,Noun,Vb,Adv} # My husband cooks well.
Sua moglie è medico. {Poss,Noun,Vb,Noun} # His wife is a doctor.
I gemelli hanno otto anni. {Det,Noun,Vb,Val,Noun} # The twins are eight years old.
Mia nipote canta in un coro. {Poss,Noun,Vb,Prep,Det,Noun} # My niece sings in a choir.
Invitiamo i nostri amici. {Vb,Det,Poss,Noun} # We invite our friends.
Il ragazzo aiuta suo padre. {Det,Noun,Vb,Poss,Noun} # The boy helps his father.
Vostra figlia è molto educata. {Poss,Noun,Vb,Adv,Adj} # Your daughter is very polite.
Telefono a mia madre. {Vb,Prep,Poss,Noun} # I phone my mother.
Il loro figlio studia a Londra. {Det,Poss,Noun,Vb,Prep,Noun} # Their son studies in London.
Sofia abbraccia suo marito. {Noun,Vb,Poss,Noun} # Sofia hugs her husband.
I vicini organizzano una festa. {Det,Noun,Vb,Det,Noun} # The neighbours are throwing a party.
Mio nipote è timido. {Poss,Noun,Vb,Adj} # My nephew is shy.
La nonna racconta una favola. {Det,Noun,Vb,Det,Noun} # Grandma tells a fairy tale.
Pietro è un vecchio amico. {Noun,Vb,Det,Adj,Noun} # Pietro is an old friend.
Conosco tua cugina. {Vb,Poss,Noun} # I know your cousin.
Il vecchio signore cammina lentamente. {Det,Adj,Noun,Vb,Adv} # The old gentleman walks slowly.
La ragazza ride molto. {Det,Noun,Vb,Adv} # The girl laughs a lot.
Siamo una grande famiglia. {Vb,Det,Adj,Noun} # We are a big family.
Tommaso chiama sua sorella ogni domenica. {Noun,Vb,Poss,Noun,Det,Date} # Tommaso calls his sister every Sunday.
Mio fratello maggiore è ingegnere. {Poss,Noun,Adj,Vb,Noun} # My older brother is an engineer.
Chiara e Matteo sono amici. {Noun,Conj,Noun,Vb,Noun} # Chiara and Matteo are friends.

# around town
Il municipio è chiuso oggi. {Det,Noun,Vb,Adj,Date} # The town hall is closed today.
Il ponte è molto antico. {Det,Noun,Vb,Adv,Adj} # The bridge is very old.
Abitiamo in centro. {Vb,Prep,Noun} # We live downtown.
La via è tranquilla di notte. {Det,Noun,Vb,Adj,Prep,Noun} # The street is quiet at night.
Il turista attraversa la piazza. {Det,Noun,Vb,Det,Noun} # The tourist crosses the square.
Il cinema proietta un film francese. {Det,Noun,Vb,Det,Noun,Adj} # The cinema is showing a French film.
I negozi sono chiusi la domenica. {Det,Noun,Vb,Adj,Det,Date} # The stores are closed on Sundays.
Lei aspetta davanti alla posta. {Noun,Vb,Adv,Prep,Noun} # She waits in front of the post office.
Il parco è pieno di fiori. {Det,Noun,Vb,Adj,Prep,Noun} # The park is full of flowers.
Cammino nella città vecchia. {Vb,Prep,Noun,Adj} # I walk in the old town.
La polizia arresta un ladro. {Det,Noun,Vb,Det,Noun} # The police arrest a thief.
Un museo apre nel nostro quartiere. {Det,Noun,Vb,Prep,Poss,Noun} # A museum is opening in our neighbourhood.
Le strade sono strette. {Det,Noun,Vb,Adj} # The streets are narrow.
Il paese è tranquillo. {Det,Noun,Vb,Adj} # The village is peaceful.
Abito in un grande palazzo. {Vb,Prep,Det,Adj,Noun} # I live in a big building.
Le campane suonano a mezzogiorno. {Det,Noun,Vb,Prep,Noun} # The bells ring at noon.
Il castello domina la valle. {Det,Noun,Vb,Det,Noun} # The castle overlooks the valley.
Visitiamo Firenze ad aprile. {Vb,Noun,Prep,Date} # We are visiting Florence in April.
La fontana decora la piazza. {Det,Noun,Vb,Det,Noun} # The fountain decorates the square.
Costruiscono una nuova scuola. {Vb,Det,Adj,Noun} # They are building a new school.
Il sindaco inaugura lo stadio. {Det,Noun,Vb,Det,Noun} # The mayor opens the stadium.
La città è rumorosa. {Det,Noun,Vb,Adj} # The city is noisy.
Lei lavora a Torino. {Noun,Vb,Prep,Noun} # She works in Turin.
Il mercato si trova vicino al fiume. {Det,Noun,Noun,Vb,Adv,Prep,Noun} # The market is located near the river.
I marciapiedi sono larghi. {Det,Noun,Vb,Adj} # The sidewalks are wide.
Conosco bene questo quartiere. {Vb,Adv,Det,Noun} # I know this neighbourhood well.
Un bar apre all'angolo. {Det,Noun,Vb,Prep,Det,Noun} # A café is opening on the corner.
La Sicilia è una bella isola. {Det,Noun,Vb,Det,Adj,Noun} # Sicily is a beautiful island.
L'Italia produce un ottimo vino. {Det,Noun,Vb,Det,Adj,Noun} # Italy produces an excellent wine.
Roma è la capitale d'Italia. {Noun,Vb,Det,Noun,Prep,Noun} # Rome is the capital of Italy.

# leisure, sport and culture
Giochiamo a calcio. {Vb,Prep,Noun} # We play soccer.
Lei nuota molto velocemente. {Noun,Vb,Adv,Adv} # She swims very fast.
Lui guarda una partita in televisione. {Noun,Vb,Det,Noun,Prep,Noun} # He watches a game on television.
Leggo il giornale. {Vb,Det,Noun} # I read the newspaper.
Ascolti la radio. {Vb,Det,Noun} # You listen to the radio.
I bambini costruiscono un castello di sabbia. {Det,Noun,Vb,Det,Noun,Prep,Noun} # The children build a sandcastle.
Lei dipinge un paesaggio. {Noun,Vb,Det,Noun} # She paints a landscape.
Il cantante ha una bella voce. {Det,Noun,Vb,Det,Adj,Noun} # The singer has a beautiful voice.
Gioca a carte con gli amici. {Vb,Prep,Noun,Prep,Det,Noun} # He plays cards with his friends.
Il film è noioso. {Det,Noun,Vb,Adj} # The movie is boring.
Faccio una foto. {Vb,Det,Noun} # I take a photo.
La squadra vince spesso. {Det,Noun,Vb,Adv} # The team often wins.
Lei corre una maratona. {Noun,Vb,Det,Noun} # She runs a marathon.
Il concerto finisce tardi. {Det,Noun,Vb,Adv} # The concert ends late.
Cantiamo una vecchia canzone. {Vb,Det,Adj,Noun} # We sing an old song.
Pescano nel lago. {Vb,Prep,Noun} # They fish in the lake.
Facciamo una passeggiata. {Vb,Det,Noun} # We go for a walk.
Il giocatore segna un gol. {Det,Noun,Vb,Det,Noun} # The player scores a goal.
La zia cuce una gonna. {Det,Noun,Vb,Det,Noun} # My aunt sews a skirt.
Colleziono francobolli. {Vb,Noun} # I collect stamps.
Il musicista accorda la chitarra. {Det,Noun,Vb,Det,Noun} # The musician tunes the guitar.
Il pubblico applaude. {Det,Noun,Vb} # The audience applauds.
Il poeta scrive poesie. {Det,Noun,Vb,Noun} # The poet writes poems.
Visitiamo una mostra. {Vb,Det,Noun} # We visit an exhibition.
Il teatro è pieno questa sera. {Det,Noun,Vb,Adj,Det,Noun} # The theatre is full this evening.
Lancio la palla. {Vb,Det,Noun} # I throw the ball.
Il cavallo salta l'ostacolo. {Det,Noun,Vb,Det,Noun} # The horse jumps the obstacle.
Lo spettacolo dura tre ore. {Det,Noun,Vb,Val,Noun} # The show lasts three hours.
Il pittore espone i suoi quadri. {Det,Noun,Vb,Det,Poss,Noun} # The painter exhibits his paintings.
Sciamo a febbraio. {Vb,Prep,Date} # We ski in February.

# feelings and descriptions
Sono contento. {Vb,Adj} # I am happy.
Lei è triste oggi. {Noun,Vb,Adj,Date} # She is sad today.
Lui è molto gentile. {Noun,Vb,Adv,Adj} # He is very kind.
Siamo stanchi. {Vb,Adj} # We are tired.
Sei coraggioso. {Vb,Adj} # You are brave.
I bambini sono allegri. {Det,Noun,Vb,Adj} # The children are cheerful.
Questa storia è vera. {Det,Noun,Vb,Adj} # This story is true.
Il problema è semplice. {Det,Noun,Vb,Adj} # The problem is simple.
La sua risposta è chiara. {Det,Poss,Noun,Vb,Adj} # Her answer is clear.
Il mio cane è fedele. {Det,Poss,Noun,Vb,Adj} # My dog is loyal.
La stanza è buia. {Det,Noun,Vb,Adj} # The room is dark.
Questo film è divertente. {Det,Noun,Vb,Adj} # This movie is fun.
Lei sembra preoccupata. {Noun,Vb,Adj} # She seems worried.
Lui rimane calmo. {Noun,Vb,Adj} # He stays calm.
La tua idea è ottima. {Det,Poss,Noun,Vb,Adj} # Your idea is excellent.
Il caffè è amaro. {Det,Noun,Vb,Adj} # The coffee is bitter.
La valigia è leggera. {Det,Noun,Vb,Adj} # The suitcase is light.
Sono molto ricchi. {Vb,Adv,Adj} # They are very rich.
Questa sedia è robusta. {Det,Noun,Vb,Adj} # This chair is sturdy.
Il sentiero è pericoloso. {Det,Noun,Vb,Adj} # The path is dangerous.
Sono sicuro della mia risposta. {Vb,Adj,Prep,Poss,Noun} # I am sure of my answer.
Lei è fiera di suo figlio. {Noun,Vb,Adj,Prep,Poss,Noun} # She is proud of her son.
Il coltello è affilato. {Det,Noun,Vb,Adj} # The knife is sharp.
L'acqua è fredda. {Det,Noun,Vb,Adj} # The water is cold.
Il ragazzo è alto e magro. {Det,Noun,Vb,Adj,Conj,Adj} # The boy is tall and thin.
Questa musica è dolce. {Det,Noun,Vb,Adj} # This music is sweet.
Il cane diventa nervoso. {Det,Noun,Vb,Adj} # The dog gets nervous.
La domanda è difficile. {Det,Noun,Vb,Adj} # The question is difficult.
Le scarpe sono sporche. {Det,Noun,Vb,Adj} # The shoes are dirty.
Il cuscino è morbido. {Det,Noun,Vb,Adj} # The pillow is soft.

# past
Ho perso il portafoglio. {Vb,Vb,Det,Noun} # I lost my wallet.
Lei ha venduto la macchina. {Noun,Vb,Vb,Det,Noun} # She sold the car.
Abbiamo visitato Venezia. {Vb,Vb,Noun} # We visited Venice.
Ha piovuto tutto il giorno. {Vb,Vb,Det,Det,Noun} # It rained all day.
Hai dormito bene. {Vb,Vb,Adv} # You slept well.
Hanno mangiato al ristorante. {Vb,Vb,Prep,Noun} # They ate at the restaurant.
Lei è partita questa mattina. {Noun,Vb,Vb,Det,Noun} # She left this morning.
Siamo andati al mare. {Vb,Vb,Prep,Noun} # We went to the seaside.
Il treno è arrivato in ritardo. {Det,Noun,Vb,Vb,Prep,Noun} # The train arrived late.
Ho ricevuto una lettera. {Vb,Vb,Det,Noun} # I received a letter.
Mio nonno ha scritto un libro. {Poss,Noun,Vb,Vb,Det,Noun} # My grandfather wrote a book.
Avete scelto un buon vino. {Vb,Vb,Det,Adj,Noun} # You chose a good wine.
Abitava a Genova. {Vb,Prep,Noun} # She used to live in Genoa.
Giocavamo in strada. {Vb,Prep,Noun} # We used to play in the street.
Ieri era una bella giornata. {Date,Vb,Det,Adj,Noun} # Yesterday was a beautiful day.
Ho comprato un cappello. {Vb,Vb,Det,Noun} # I bought a hat.
Abbiamo visto un film ieri. {Vb,Vb,Det,Noun,Date} # We saw a movie yesterday.
Maria ha chiamato il medico. {Noun,Vb,Vb,Det,Noun} # Maria called the doctor.
I ragazzi hanno pulito la cucina. {Det,Noun,Vb,Vb,Det,Noun} # The boys cleaned the kitchen.
Ho dimenticato le chiavi. {Vb,Vb,Det,Noun} # I forgot the keys.
Lui è tornato a casa. {Noun,Vb,Vb,Prep,Noun} # He came back home.
Hai letto questo libro. {Vb,Vb,Det,Noun} # You have read this book.
Abbiamo cenato tardi. {Vb,Vb,Adv} # We had dinner late.
Il cane ha mangiato la torta. {Det,Noun,Vb,Vb,Det,Noun} # The dog ate the cake.
Ho incontrato Paola al mercato. {Vb,Vb,Noun,Prep,Noun} # I met Paola at the market.
Sono nato a Bologna. {Vb,Vb,Prep,Noun} # I was born in Bologna.
La nonna ha preparato il pranzo. {Det,Noun,Vb,Vb,Det,Noun} # Grandma made lunch.
Hanno chiuso il negozio. {Vb,Vb,Det,Noun} # They closed the store.
Ho trovato un gatto. {Vb,Vb,Det,Noun} # I found a cat.
Lei ha aperto la porta. {Noun,Vb,Vb,Det,Noun} # She opened the door.
Abbiamo ballato tutta la notte. {Vb,Vb,Det,Det,Noun} # We danced all night.
Il bambino ha rotto un bicchiere. {Det,Noun,Vb,Vb,Det,Noun} # The child broke a glass.
Era una notte fredda. {Vb,Det,Noun,Adj} # It was a cold night.
Avevo un cane bianco. {Vb,Det,Noun,Adj} # I used to have a white dog.
La festa è finita presto. {Det,Noun,Vb,Vb,Adv} # The party ended early.

# future, and verbs with an infinitive
Verrò domani. {Vb,Date} # I will come tomorrow.
Lei chiamerà questa sera. {Noun,Vb,Det,Noun} # She will call this evening.
Compreremo una casa. {Vb,Det,Noun} # We will buy a house.
Domenica farà bel tempo. {Date,Vb,Adj,Noun} # The weather will be nice on Sunday.
Vedrai i tuoi amici sabato. {Vb,Det,Poss,Noun,Date} # You will see your friends on Saturday.
Partiranno a gennaio. {Vb,Prep,Date} # They will leave in January.
Vado a comprare il latte. {Vb,Prep,Vb,Det,Noun} # I am going to buy milk.
Lei canterà una canzone. {Noun,Vb,Det,Noun} # She will sing a song.
Mangeremo fuori. {Vb,Particle} # We will eat out.
Il treno arriverà alle dieci. {Det,Noun,Vb,Prep,Val} # The train will arrive at ten.
Studierò medicina. {Vb,Noun} # I will study medicine.
Ti scriverò una lettera. {Noun,Vb,Det,Noun} # I will write you a letter.
Domani pioverà. {Date,Vb} # It will rain tomorrow.
Torneremo a settembre. {Vb,Prep,Date} # We will come back in September.
Il negozio aprirà lunedì. {Det,Noun,Vb,Date} # The store will open on Monday.
Voglio imparare lo spagnolo. {Vb,Vb,Det,Noun} # I want to learn Spanish.
Possiamo partire domani. {Vb,Vb,Date} # We can leave tomorrow.
Devo finire il lavoro. {Vb,Vb,Det,Noun} # I must finish the work.
Lei vuole visitare il museo. {Noun,Vb,Vb,Det,Noun} # She wants to visit the museum.
Potete aprire la finestra. {Vb,Vb,Det,Noun} # You can open the window.

# negation
Non mangio carne. {Negative,Vb,Noun} # I do not eat meat.
Non conosco questa città. {Negative,Vb,Det,Noun} # I do not know this city.
Lei non lavora il lunedì. {Noun,Negative,Vb,Det,Date} # She does not work on Mondays.
Non usciamo questa sera. {Negative,Vb,Det,Noun} # We are not going out this evening.
Non dormi abbastanza. {Negative,Vb,Adv} # You do not sleep enough.
Non guardano mai la televisione. {Negative,Vb,Negative,Det,Noun} # They never watch television.
Il negozio non è aperto. {Det,Noun,Negative,Vb,Adj} # The store is not open.
Non mi piace il caffè. {Negative,Noun,Vb,Det,Noun} # I do not like coffee.
Non capisco la domanda. {Negative,Vb,Det,Noun} # I do not understand the question.
Non ho tempo. {Negative,Vb,Noun} # I do not have time.
Il bambino non vuole dormire. {Det,Noun,Negative,Vb,Vb} # The child does not want to sleep.
Non abbiamo una macchina. {Negative,Vb,Det,Noun} # We do not have a car.
Non parlo tedesco. {Negative,Vb,Noun} # I do not speak German.
Mio fratello non fuma. {Poss,Noun,Negative,Vb} # My brother does not smoke.
Non trovo le chiavi. {Negative,Vb,Det,Noun} # I cannot find the keys.
Oggi non piove. {Date,Negative,Vb} # It is not raining today.
Non è difficile. {Negative,Vb,Adj} # It is not difficult.
Non c'è latte. {Negative,Noun,Vb,Noun} # There is no milk.
Non ho visto il film. {Negative,Vb,Vb,Det,Noun} # I have not seen the movie.
Il telefono non funziona. {Det,Noun,Negative,Vb} # The phone does not work.

# questions
Dove abiti? {QuestionWord,Vb} # Where do you live?
Quando arriva il treno? {QuestionWord,Vb,Det,Noun} # When does the train arrive?
Perché sei triste? {QuestionWord,Vb,Adj} # Why are you sad?
Come sta tua madre? {QuestionWord,Vb,Poss,Noun} # How is your mother?
Chi guarda i bambini? {QuestionWord,Vb,Det,Noun} # Who is watching the children?
Quanto costa questo pane? {QuestionWord,Vb,Det,Noun} # How much is this bread?
Dove sono le mie scarpe? {QuestionWord,Vb,Det,Poss,Noun} # Where are my shoes?
Ti piace la musica? {Noun,Vb,Det,Noun} # Do you like music?
Dov'è la stazione? {QuestionWord,Vb,Det,Noun} # Where is the station?
Cosa mangi? {QuestionWord,Vb} # What are you eating?
Come ti chiami? {QuestionWord,Noun,Vb} # What is your name?
Quando parte l'aereo? {QuestionWord,Vb,Det,Noun} # When does the plane leave?
Chi ha mangiato la torta? {QuestionWord,Vb,Vb,Det,Noun} # Who ate the cake?
Perché piange il bambino? {QuestionWord,Vb,Det,Noun} # Why is the child crying?
Dove lavora tuo padre? {QuestionWord,Vb,Poss,Noun} # Where does your father work?
Hai fame? {Vb,Noun} # Are you hungry?
Parli italiano? {Vb,Noun} # Do you speak Italian?
Quanti anni hai? {QuestionWord,Noun,Vb} # How old are you?
Come stai oggi? {QuestionWord,Vb,Date} # How are you today?
Dove andiamo domani? {QuestionWord,Vb,Date} # Where are we going tomorrow?
Chi è quella ragazza? {QuestionWord,Vb,Det,Noun} # Who is that girl?
Quando comincia la lezione? {QuestionWord,Vb,Det,Noun} # When does the lesson start?
Vuoi un caffè? {Vb,Det,Noun} # Do you want a coffee?
Perché ridi? {QuestionWord,Vb} # Why are you laughing?
Com'è il tempo oggi? {QuestionWord,Vb,Det,Noun,Date} # What is the weather like today?

# imperatives
Chiudi la porta. {Vb,Det,Noun} # Close the door.
Apri la finestra. {Vb,Det,Noun} # Open the window.
Dammi il libro. {Vb,Det,Noun} # Give me the book.
Non toccare questo quadro. {Negative,Vb,Det,Noun} # Do not touch this painting.
Ascolta la maestra. {Vb,Det,Noun} # Listen to the teacher.
Mangia la verdura. {Vb,Det,Noun} # Eat your vegetables.
Vieni qui. {Vb,Adv} # Come here.
Aspetta un momento. {Vb,Det,Noun} # Wait a moment.
Lavati le mani. {Vb,Det,Noun} # Wash your hands.
Prendi l'ombrello. {Vb,Det,Noun} # Take the umbrella.
Parla più lentamente. {Vb,Adv,Adv} # Speak more slowly.
Spegni il telefono. {Vb,Det,Noun} # Turn off the phone.
Guarda questa foto. {Vb,Det,Noun} # Look at this photo.
Non correre in casa. {Negative,Vb,Prep,Noun} # Do not run in the house.
Scrivi il tuo nome. {Vb,Det,Poss,Noun} # Write your name.
Bevi un bicchiere d'acqua. {Vb,Det,Noun,Prep,Noun} # Drink a glass of water.
Compra il pane. {Vb,Det,Noun} # Buy the bread.
Leggi questa pagina. {Vb,Det,Noun} # Read this page.
Porta il cane fuori. {Vb,Det,Noun,Adv} # Take the dog outside.
Entrate in classe. {Vb,Prep,Noun} # Come into the classroom.

# greetings, numbers and clauses
Buongiorno, come stai? {Expr,QuestionWord,Vb} # Good morning, how are you?
Grazie per il tuo aiuto. {Expr,Prep,Det,Poss,Noun} # Thank you for your help.
Ho tre fratelli e due sorelle. {Vb,Val,Noun,Conj,Val,Noun} # I have three brothers and two sisters.
Lui ha venti anni. {Noun,Vb,Val,Noun} # He is twenty years old.
Il film comincia alle nove. {Det,Noun,Vb,Prep,Val} # The movie starts at nine.
Sono le tre. {Vb,Det,Val} # It is three o'clock.
Il primo giorno è difficile. {Det,Val,Noun,Vb,Adj} # The first day is difficult.
Abbiamo comprato cinque mele. {Vb,Vb,Val,Noun} # We bought five apples.
La settimana ha sette giorni. {Det,Noun,Vb,Val,Noun} # A week has seven days.
Oggi è martedì. {Date,Vb,Date} # Today is Tuesday.
Il mio compleanno è a ottobre. {Det,Poss,Noun,Vb,Prep,Date} # My birthday is in October.
Ciao, sono Marco. {Expr,Vb,Noun} # Hi, I am Marco.
So che sei stanco. {Vb,Conj,Vb,Adj} # I know that you are tired.
Se vuoi, possiamo partire. {Conj,Vb,Vb,Vb} # If you want, we can leave.
Lavora perché ama il suo mestiere. {Vb,Conj,Vb,Det,Poss,Noun} # He works because he loves his job.

# ===== level 2: slightly longer sentences =====

# at home
Il vecchio orologio della cucina suona ogni ora. {Det,Adj,Noun,Prep,Noun,Vb,Det,Noun} # The old kitchen clock chimes every hour.
Ogni sabato mattina puliamo tutta la casa insieme. {Det,Date,Noun,Vb,Det,Det,Noun,Adv} # Every Saturday morning we clean the whole house together.
Mia sorella ha appeso uno specchio rotondo sopra il lavandino. {Poss,Noun,Vb,Vb,Det,Noun,Adj,Prep,Det,Noun} # My sister hung a round mirror above the sink.
Il tappeto rosso del corridoio era molto sporco. {Det,Noun,Adj,Prep,Noun,Vb,Adv,Adj} # The red rug in the hallway was very dirty.
Devo ancora stirare le camicie bianche di mio marito. {Vb,Adv,Vb,Det,Noun,Adj,Prep,Poss,Noun} # I still have to iron my husband's white shirts.
Stiamo dipingendo le pareti della camera con un colore chiaro. {Vb,Vb,Det,Noun,Prep,Noun,Prep,Det,Noun,Adj} # We are painting the bedroom walls in a light colour.
Quando torno a casa, tolgo subito le scarpe bagnate. {Conj,Vb,Prep,Noun,Vb,Adv,Det,Noun,Adj} # When I get home, I take off my wet shoes right away.
Il nostro vicino ha comprato una poltrona comoda e una lampada moderna. {Det,Poss,Noun,Vb,Vb,Det,Noun,Adj,Conj,Det,Noun,Adj} # Our neighbour bought a comfortable armchair and a modern lamp.
La lavatrice nuova è più silenziosa della vecchia lavastoviglie. {Det,Noun,Adj,Vb,Adv,Adj,Prep,Adj,Noun} # The new washing machine is quieter than the old dishwasher.
Ho messo le coperte pesanti nel cassetto più grande. {Vb,Vb,Det,Noun,Adj,Prep,Noun,Adv,Adj} # I put the heavy blankets in the biggest drawer.
I bambini hanno lasciato i giocattoli sul pavimento del soggiorno. {Det,Noun,Vb,Vb,Det,Noun,Prep,Noun,Prep,Noun} # The children left their toys on the living room floor.
Mentre cucinavo, mio figlio apparecchiava la tavola in sala. {Conj,Vb,Poss,Noun,Vb,Det,Noun,Prep,Noun} # While I was cooking, my son was setting the table in the dining room.
La finestra della soffitta non si chiude più bene. {Det,Noun,Prep,Noun,Negative,Noun,Vb,Adv,Adv} # The attic window no longer closes properly.
Domani cambieremo le lenzuola e laveremo le tende gialle. {Date,Vb,Det,Noun,Conj,Vb,Det,Noun,Adj} # Tomorrow we will change the sheets and wash the yellow curtains.
Il balcone piccolo è pieno di vasi colorati. {Det,Noun,Adj,Vb,Adj,Prep,Noun,Adj} # The small balcony is full of colourful pots.
Abbiamo spostato il tavolo di legno vicino alla finestra. {Vb,Vb,Det,Noun,Prep,Noun,Adv,Prep,Noun} # We moved the wooden table near the window.
La caldaia che abbiamo installato funziona molto bene. {Det,Noun,Noun,Vb,Vb,Vb,Adv,Adv} # The boiler that we installed works very well.
Mio padre sta riparando la serratura della porta principale. {Poss,Noun,Vb,Vb,Det,Noun,Prep,Noun,Adj} # My father is repairing the lock on the main door.
Ci alziamo sempre presto e facciamo colazione in terrazza. {Noun,Vb,Adv,Adv,Conj,Vb,Noun,Prep,Noun} # We always get up early and have breakfast on the terrace.
Il gatto grigio si nasconde sempre sotto il letto dei miei genitori. {Det,Noun,Adj,Noun,Vb,Adv,Prep,Det,Noun,Prep,Poss,Noun} # The grey cat always hides under my parents' bed.
Ho dimenticato di spegnere la luce del bagno stamattina. {Vb,Vb,Prep,Vb,Det,Noun,Prep,Noun,Date} # I forgot to turn off the bathroom light this morning.
La polvere si accumula rapidamente sugli scaffali alti. {Det,Noun,Noun,Vb,Adv,Prep,Noun,Adj} # Dust builds up quickly on the high shelves.
Se piove, stendiamo i panni in cantina. {Conj,Vb,Vb,Det,Noun,Prep,Noun} # If it rains, we hang the laundry in the cellar.
Il rubinetto della vasca perde acqua da tre giorni. {Det,Noun,Prep,Noun,Vb,Noun,Prep,Val,Noun} # The bathtub tap has been leaking water for three days.
Voglio comprare un divano più largo per il salotto. {Vb,Vb,Det,Noun,Adv,Adj,Prep,Det,Noun} # I want to buy a wider couch for the living room.

# food and cooking
Mia nonna prepara sempre una minestra calda con le verdure dell'orto. {Poss,Noun,Vb,Adv,Det,Noun,Adj,Prep,Det,Noun,Prep,Det,Noun} # My grandmother always makes a hot soup with vegetables from the garden.
Il cuoco ha tagliato le cipolle e le carote molto sottili. {Det,Noun,Vb,Vb,Det,Noun,Conj,Det,Noun,Adv,Adj} # The cook cut the onions and the carrots very thin.
Abbiamo ordinato due pizze grandi e una bottiglia di acqua frizzante. {Vb,Vb,Val,Noun,Adj,Conj,Det,Noun,Prep,Noun,Adj} # We ordered two large pizzas and a bottle of sparkling water.
Il pane integrale del forno all'angolo è sempre fresco. {Det,Noun,Adj,Prep,Noun,Prep,Det,Noun,Vb,Adv,Adj} # The wholemeal bread from the bakery on the corner is always fresh.
Sto mescolando la farina con le uova e lo zucchero. {Vb,Vb,Det,Noun,Prep,Det,Noun,Conj,Det,Noun} # I am mixing the flour with the eggs and the sugar.
I bambini non vogliono mangiare gli spinaci cotti. {Det,Noun,Negative,Vb,Vb,Det,Noun,Adj} # The children do not want to eat the cooked spinach.
La cameriera gentile ci ha portato subito il conto. {Det,Noun,Adj,Noun,Vb,Vb,Adv,Det,Noun} # The kind waitress brought us the bill right away.
Questo formaggio stagionato è più saporito di quello fresco. {Det,Noun,Adj,Vb,Adv,Adj,Prep,Noun,Adj} # This aged cheese is tastier than the fresh one.
Dobbiamo comprare dei pomodori maturi per la salsa. {Vb,Vb,Det,Noun,Adj,Prep,Det,Noun} # We have to buy some ripe tomatoes for the sauce.
Quando l'acqua bolle, butto la pasta nella pentola. {Conj,Det,Noun,Vb,Vb,Det,Noun,Prep,Noun} # When the water boils, I throw the pasta into the pot.
Ieri sera abbiamo cenato in una piccola trattoria vicino al porto. {Date,Noun,Vb,Vb,Prep,Det,Adj,Noun,Adv,Prep,Noun} # Last night we had dinner in a small trattoria near the harbour.
Il macellaio mi ha consigliato una bistecca tenera. {Det,Noun,Noun,Vb,Vb,Det,Noun,Adj} # The butcher recommended a tender steak to me.
La torta di mele che hai preparato era squisita. {Det,Noun,Prep,Noun,Noun,Vb,Vb,Vb,Adj} # The apple cake that you made was delicious.
Bevo sempre un bicchiere di succo d'arancia a colazione. {Vb,Adv,Det,Noun,Prep,Noun,Prep,Noun,Prep,Noun} # I always drink a glass of orange juice at breakfast.
Mio zio coltiva dei peperoni piccanti nel suo giardino. {Poss,Noun,Vb,Det,Noun,Adj,Prep,Poss,Noun} # My uncle grows hot peppers in his garden.
Il pesce fritto di questo ristorante costa troppo. {Det,Noun,Adj,Prep,Det,Noun,Vb,Adv} # The fried fish at this restaurant costs too much.
Aggiungo un cucchiaio di olio e un pizzico di sale. {Vb,Det,Noun,Prep,Noun,Conj,Det,Noun,Prep,Noun} # I add a spoonful of oil and a pinch of salt.
La zuppa era così calda che mi sono bruciato la lingua. {Det,Noun,Vb,Adv,Adj,Conj,Noun,Vb,Vb,Det,Noun} # The soup was so hot that I burned my tongue.
Preferisco il caffè amaro, ma mia moglie lo beve dolce. {Vb,Det,Noun,Adj,Conj,Poss,Noun,Noun,Vb,Adj} # I prefer bitter coffee, but my wife drinks it sweet.
Il fruttivendolo vende delle fragole dolci e delle pesche profumate. {Det,Noun,Vb,Det,Noun,Adj,Conj,Det,Noun,Adj} # The greengrocer sells sweet strawberries and fragrant peaches.
Abbiamo finito di mangiare il dolce alle dieci. {Vb,Vb,Prep,Vb,Det,Noun,Prep,Val} # We finished eating dessert at ten.
La pentola grande è ancora sporca di sugo. {Det,Noun,Adj,Vb,Adv,Adj,Prep,Noun} # The big pot is still dirty with sauce.
Domenica prepareremo un arrosto con le patate al forno. {Date,Vb,Det,Noun,Prep,Det,Noun,Prep,Noun} # On Sunday we will make a roast with baked potatoes.
Il gelato alla vaniglia si scioglie velocemente al sole. {Det,Noun,Prep,Noun,Noun,Vb,Adv,Prep,Noun} # The vanilla ice cream melts quickly in the sun.
Non mangio carne perché preferisco i legumi e i cereali. {Negative,Vb,Noun,Conj,Vb,Det,Noun,Conj,Det,Noun} # I do not eat meat because I prefer legumes and grains.

# work
La nuova direttrice ha organizzato una riunione lunga e noiosa. {Det,Adj,Noun,Vb,Vb,Det,Noun,Adj,Conj,Adj} # The new director organised a long and boring meeting.
Devo finire questa relazione entro venerdì pomeriggio. {Vb,Vb,Det,Noun,Prep,Date,Noun} # I have to finish this report by Friday afternoon.
Il mio collega sta scrivendo una lettera al cliente tedesco. {Det,Poss,Noun,Vb,Vb,Det,Noun,Prep,Noun,Adj} # My colleague is writing a letter to the German client.
L'azienda ha assunto tre giovani ingegneri e un contabile esperto. {Det,Noun,Vb,Vb,Val,Adj,Noun,Conj,Det,Noun,Adj} # The company hired three young engineers and an experienced accountant.
Lavoro in un piccolo ufficio al terzo piano di un palazzo antico. {Vb,Prep,Det,Adj,Noun,Prep,Val,Noun,Prep,Det,Noun,Adj} # I work in a small office on the third floor of an old building.
Il tecnico ha installato un programma nuovo sul mio computer. {Det,Noun,Vb,Vb,Det,Noun,Adj,Prep,Poss,Noun} # The technician installed a new program on my computer.
Gli operai della fabbrica cominciano a lavorare alle sei. {Det,Noun,Prep,Noun,Vb,Prep,Vb,Prep,Val} # The factory workers start working at six.
La segretaria risponde gentilmente a tutte le telefonate. {Det,Noun,Vb,Adv,Prep,Det,Det,Noun} # The secretary answers all the phone calls politely.
Ho mandato il preventivo al fornitore, ma non ha ancora risposto. {Vb,Vb,Det,Noun,Prep,Noun,Conj,Negative,Vb,Adv,Vb} # I sent the quote to the supplier, but he has not replied yet.
Il capo vuole parlare con te dopo la pausa pranzo. {Det,Noun,Vb,Vb,Prep,Noun,Prep,Det,Noun,Noun} # The boss wants to talk with you after the lunch break.
Mia cugina fa l'infermiera in un grande ospedale pubblico. {Poss,Noun,Vb,Det,Noun,Prep,Det,Adj,Noun,Adj} # My cousin works as a nurse in a large public hospital.
L'idraulico arriverà domani mattina con gli attrezzi necessari. {Det,Noun,Vb,Date,Noun,Prep,Det,Noun,Adj} # The plumber will arrive tomorrow morning with the necessary tools.
Il negozio dove lavoro chiude tardi il sabato. {Det,Noun,Adv,Vb,Vb,Adv,Det,Date} # The shop where I work closes late on Saturdays.
Abbiamo firmato un contratto importante con una ditta straniera. {Vb,Vb,Det,Noun,Adj,Prep,Det,Noun,Adj} # We signed an important contract with a foreign firm.
La stampante dell'ufficio è rotta da una settimana. {Det,Noun,Prep,Det,Noun,Vb,Adj,Prep,Det,Noun} # The office printer has been broken for a week.
Se finisco presto, ti aiuto con le fatture. {Conj,Vb,Adv,Noun,Vb,Prep,Det,Noun} # If I finish early, I will help you with the invoices.
Il muratore ha costruito un muro alto intorno al cortile. {Det,Noun,Vb,Vb,Det,Noun,Adj,Adv,Prep,Noun} # The bricklayer built a high wall around the courtyard.
Il camionista guida tutta la notte e dorme di giorno. {Det,Noun,Vb,Det,Det,Noun,Conj,Vb,Prep,Noun} # The truck driver drives all night and sleeps during the day.
La commessa ha sistemato i maglioni sugli scaffali. {Det,Noun,Vb,Vb,Det,Noun,Prep,Noun} # The shop assistant arranged the sweaters on the shelves.
Il giornalista che ha scritto l'articolo vive a Milano. {Det,Noun,Noun,Vb,Vb,Det,Noun,Vb,Prep,Noun} # The journalist who wrote the article lives in Milan.
Dopo la riunione, abbiamo preso un caffè al bar. {Prep,Det,Noun,Vb,Vb,Det,Noun,Prep,Noun} # After the meeting, we had a coffee at the bar.
Il falegname sta costruendo una libreria per la nostra scuola. {Det,Noun,Vb,Vb,Det,Noun,Prep,Det,Poss,Noun} # The carpenter is building a bookcase for our school.
Guadagno poco, ma il mio lavoro è interessante. {Vb,Adv,Conj,Det,Poss,Noun,Vb,Adj} # I earn little, but my job is interesting.
La nostra squadra ha completato il progetto in anticipo. {Det,Poss,Noun,Vb,Vb,Det,Noun,Prep,Noun} # Our team completed the project ahead of schedule.
Il postino lascia sempre i pacchi davanti al cancello. {Det,Noun,Vb,Adv,Det,Noun,Adv,Prep,Noun} # The mail carrier always leaves the parcels in front of the gate.

# school
La professoressa di storia ha spiegato una lezione difficile. {Det,Noun,Prep,Noun,Vb,Vb,Det,Noun,Adj} # The history teacher explained a difficult lesson.
Gli studenti stanno leggendo un romanzo breve in classe. {Det,Noun,Vb,Vb,Det,Noun,Adj,Prep,Noun} # The students are reading a short novel in class.
Devo studiare tre capitoli di chimica per l'esame di giovedì. {Vb,Vb,Val,Noun,Prep,Noun,Prep,Det,Noun,Prep,Date} # I have to study three chapters of chemistry for Thursday's exam.
Mio fratello minore ha imparato a scrivere il suo nome. {Poss,Noun,Adj,Vb,Vb,Prep,Vb,Det,Poss,Noun} # My younger brother learned to write his name.
La biblioteca della scuola apre alle otto e chiude alle cinque. {Det,Noun,Prep,Noun,Vb,Prep,Val,Conj,Vb,Prep,Val} # The school library opens at eight and closes at five.
Il maestro ha corretto i compiti con una penna rossa. {Det,Noun,Vb,Vb,Det,Noun,Prep,Det,Noun,Adj} # The teacher marked the homework with a red pen.
Quando suona la campanella, i ragazzi corrono in cortile. {Conj,Vb,Det,Noun,Det,Noun,Vb,Prep,Noun} # When the bell rings, the kids run into the courtyard.
Abbiamo visitato un museo interessante con tutta la classe. {Vb,Vb,Det,Noun,Adj,Prep,Det,Det,Noun} # We visited an interesting museum with the whole class.
La mia compagna di banco disegna molto bene. {Det,Poss,Noun,Prep,Noun,Vb,Adv,Adv} # My desk mate draws very well.
Non ho capito l'ultimo esercizio di matematica. {Negative,Vb,Vb,Det,Adj,Noun,Prep,Noun} # I did not understand the last maths exercise.
Il preside parlerà agli studenti domani mattina in palestra. {Det,Noun,Vb,Prep,Noun,Date,Noun,Prep,Noun} # The principal will speak to the students tomorrow morning in the gym.
Ho preso un bel voto perché avevo studiato molto. {Vb,Vb,Det,Adj,Noun,Conj,Vb,Vb,Adv} # I got a good mark because I had studied a lot.
I libri che cerchi sono sullo scaffale in fondo. {Det,Noun,Noun,Vb,Vb,Prep,Noun,Prep,Noun} # The books that you are looking for are on the shelf at the back.
La lavagna nuova è più grande della vecchia cattedra. {Det,Noun,Adj,Vb,Adv,Adj,Prep,Adj,Noun} # The new blackboard is bigger than the old teacher's desk.
Stiamo preparando una ricerca sugli animali della foresta. {Vb,Vb,Det,Noun,Prep,Noun,Prep,Noun} # We are preparing a project on the animals of the forest.
Il bambino timido ha alzato la mano e ha risposto bene. {Det,Noun,Adj,Vb,Vb,Det,Noun,Conj,Vb,Vb,Adv} # The shy boy raised his hand and answered well.
L'università offre un corso serale di lingua spagnola. {Det,Noun,Vb,Det,Noun,Adj,Prep,Noun,Adj} # The university offers an evening course in Spanish.
Ogni studente deve portare un quaderno e due matite. {Det,Noun,Vb,Vb,Det,Noun,Conj,Val,Noun} # Every student must bring a notebook and two pencils.
Il corso di musica comincia a settembre e finisce a giugno. {Det,Noun,Prep,Noun,Vb,Prep,Date,Conj,Vb,Prep,Date} # The music course starts in September and ends in June.
Ho dimenticato lo zaino pesante sull'autobus della scuola. {Vb,Vb,Det,Noun,Adj,Prep,Det,Noun,Prep,Noun} # I forgot my heavy backpack on the school bus.
La maestra ci legge una favola dopo la ricreazione. {Det,Noun,Noun,Vb,Det,Noun,Prep,Det,Noun} # The teacher reads us a fairy tale after recess.
Se studi con attenzione, supererai la prova facilmente. {Conj,Vb,Prep,Noun,Vb,Det,Noun,Adv} # If you study carefully, you will pass the test easily.
Gli alunni hanno scritto un tema lungo sulle vacanze estive. {Det,Noun,Vb,Vb,Det,Noun,Adj,Prep,Noun,Adj} # The pupils wrote a long essay about the summer holidays.
Mia figlia vuole diventare una veterinaria famosa. {Poss,Noun,Vb,Vb,Det,Noun,Adj} # My daughter wants to become a famous vet.
Il laboratorio di scienze si trova accanto alla mensa. {Det,Noun,Prep,Noun,Noun,Vb,Adv,Prep,Noun} # The science lab is next to the cafeteria.

# travel and transport
Abbiamo prenotato una camera doppia in un albergo tranquillo. {Vb,Vb,Det,Noun,Adj,Prep,Det,Noun,Adj} # We booked a double room in a quiet hotel.
Il treno veloce per Roma parte dal binario quattro. {Det,Noun,Adj,Prep,Noun,Vb,Prep,Noun,Val} # The fast train to Rome leaves from platform four.
Ho perso il passaporto durante il viaggio in Spagna. {Vb,Vb,Det,Noun,Prep,Det,Noun,Prep,Noun} # I lost my passport during the trip to Spain.
La guida turistica ci ha mostrato una chiesa antica. {Det,Noun,Adj,Noun,Vb,Vb,Det,Noun,Adj} # The tour guide showed us an old church.
L'aereo è atterrato in ritardo per la nebbia fitta. {Det,Noun,Vb,Vb,Prep,Noun,Prep,Det,Noun,Adj} # The plane landed late because of the thick fog.
Dobbiamo cambiare treno alla stazione centrale di Bologna. {Vb,Vb,Noun,Prep,Noun,Adj,Prep,Noun} # We have to change trains at Bologna central station.
La valigia blu di mia madre è troppo pesante. {Det,Noun,Adj,Prep,Poss,Noun,Vb,Adv,Adj} # My mother's blue suitcase is too heavy.
Stiamo cercando un parcheggio libero vicino al centro storico. {Vb,Vb,Det,Noun,Adj,Adv,Prep,Noun,Adj} # We are looking for a free parking spot near the historic centre.
Il traghetto attraversa il lago in venti minuti. {Det,Noun,Vb,Det,Noun,Prep,Val,Noun} # The ferry crosses the lake in twenty minutes.
Quando arriveremo in montagna, faremo una lunga passeggiata. {Conj,Vb,Prep,Noun,Vb,Det,Adj,Noun} # When we get to the mountains, we will go for a long walk.
L'autista del pullman ha caricato i bagagli lentamente. {Det,Noun,Prep,Noun,Vb,Vb,Det,Noun,Adv} # The coach driver loaded the luggage slowly.
Abbiamo noleggiato una macchina piccola per visitare la costa. {Vb,Vb,Det,Noun,Adj,Prep,Vb,Det,Noun} # We rented a small car to visit the coast.
Il sentiero che porta al rifugio è stretto e ripido. {Det,Noun,Noun,Vb,Prep,Noun,Vb,Adj,Conj,Adj} # The path that leads to the mountain hut is narrow and steep.
I turisti giapponesi fotografano la fontana della piazza. {Det,Noun,Adj,Vb,Det,Noun,Prep,Noun} # The Japanese tourists photograph the fountain in the square.
La prossima estate andremo in campeggio con i nostri amici. {Det,Adj,Noun,Vb,Prep,Noun,Prep,Det,Poss,Noun} # Next summer we will go camping with our friends.
Ho comprato due biglietti economici per il volo di lunedì. {Vb,Vb,Val,Noun,Adj,Prep,Det,Noun,Prep,Date} # I bought two cheap tickets for Monday's flight.
La metropolitana era piena e abbiamo preso un taxi. {Det,Noun,Vb,Adj,Conj,Vb,Vb,Det,Noun} # The subway was full and we took a taxi.
Il controllore ha chiesto i biglietti a tutti i passeggeri. {Det,Noun,Vb,Vb,Det,Noun,Prep,Det,Det,Noun} # The conductor asked all the passengers for their tickets.
Mi piace viaggiare in treno perché posso leggere tranquillamente. {Noun,Vb,Vb,Prep,Noun,Conj,Vb,Vb,Adv} # I like travelling by train because I can read in peace.
La strada per il mare passa attraverso un bosco fitto. {Det,Noun,Prep,Det,Noun,Vb,Prep,Det,Noun,Adj} # The road to the sea goes through a thick wood.
Siamo partiti presto per evitare il traffico dell'autostrada. {Vb,Vb,Adv,Prep,Vb,Det,Noun,Prep,Det,Noun} # We left early to avoid the highway traffic.
Il nostro volo farà uno scalo breve a Parigi. {Det,Poss,Noun,Vb,Det,Noun,Adj,Prep,Noun} # Our flight will make a short stopover in Paris.
Ho lasciato la bicicletta davanti alla stazione degli autobus. {Vb,Vb,Det,Noun,Adv,Prep,Noun,Prep,Noun} # I left my bicycle in front of the bus station.
L'isola dove passiamo le vacanze è piccola e silenziosa. {Det,Noun,Adv,Vb,Det,Noun,Vb,Adj,Conj,Adj} # The island where we spend our holidays is small and quiet.
Il capitano della nave saluta i passeggeri sul ponte. {Det,Noun,Prep,Noun,Vb,Det,Noun,Prep,Noun} # The ship's captain greets the passengers on the deck.

# weather and nature
Un vento freddo soffia dalle montagne verso la pianura. {Det,Noun,Adj,Vb,Prep,Noun,Prep,Det,Noun} # A cold wind blows from the mountains toward the plain.
Ieri ha piovuto forte per tutto il pomeriggio. {Date,Vb,Vb,Adv,Prep,Det,Det,Noun} # Yesterday it rained hard all afternoon.
Le foglie gialle degli alberi cadono lentamente sul prato. {Det,Noun,Adj,Prep,Noun,Vb,Adv,Prep,Noun} # The yellow leaves of the trees fall slowly onto the lawn.
Il sole caldo di luglio asciuga rapidamente la terra bagnata. {Det,Noun,Adj,Prep,Date,Vb,Adv,Det,Noun,Adj} # The hot July sun quickly dries the wet ground.
Domani nevicherà in collina e il vento sarà molto freddo. {Date,Vb,Prep,Noun,Conj,Det,Noun,Vb,Adv,Adj} # Tomorrow it will snow in the hills and the wind will be very cold.
Un piccolo uccello ha costruito il nido sotto il tetto. {Det,Adj,Noun,Vb,Vb,Det,Noun,Prep,Det,Noun} # A little bird built its nest under the roof.
Il fiume è molto alto dopo la tempesta di ieri. {Det,Noun,Vb,Adv,Adj,Prep,Det,Noun,Prep,Date} # The river is very high after yesterday's storm.
Le nuvole scure coprono il cielo sopra la città. {Det,Noun,Adj,Vb,Det,Noun,Prep,Det,Noun} # Dark clouds cover the sky above the city.
In primavera i campi sono pieni di fiori selvatici. {Prep,Noun,Det,Noun,Vb,Adj,Prep,Noun,Adj} # In spring the fields are full of wild flowers.
Il contadino raccoglie le olive mature con una rete larga. {Det,Noun,Vb,Det,Noun,Adj,Prep,Det,Noun,Adj} # The farmer harvests the ripe olives with a wide net.
Quando il temporale è finito, siamo usciti in giardino. {Conj,Det,Noun,Vb,Vb,Vb,Vb,Prep,Noun} # When the thunderstorm ended, we went out into the garden.
Le api volano intorno ai fiori profumati del ciliegio. {Det,Noun,Vb,Adv,Prep,Noun,Adj,Prep,Noun} # The bees fly around the fragrant flowers of the cherry tree.
La nebbia fitta nasconde le case in fondo alla valle. {Det,Noun,Adj,Vb,Det,Noun,Prep,Noun,Prep,Noun} # The thick fog hides the houses at the bottom of the valley.
Il lago ghiacciato brilla sotto la luce della luna. {Det,Noun,Adj,Vb,Prep,Det,Noun,Prep,Noun} # The frozen lake shines under the moonlight.
Un cervo giovane beveva tranquillamente vicino al ruscello. {Det,Noun,Adj,Vb,Adv,Adv,Prep,Noun} # A young deer was drinking calmly near the stream.
Le onde alte hanno distrutto il vecchio molo di legno. {Det,Noun,Adj,Vb,Vb,Det,Adj,Noun,Prep,Noun} # The high waves destroyed the old wooden pier.
Stanotte il cielo era limpido e pieno di stelle. {Date,Det,Noun,Vb,Adj,Conj,Adj,Prep,Noun} # Last night the sky was clear and full of stars.
I pastori portano le pecore sui pascoli alti in estate. {Det,Noun,Vb,Det,Noun,Prep,Noun,Adj,Prep,Noun} # The shepherds take the sheep to the high pastures in summer.
La pioggia leggera bagna i tetti rossi del paese. {Det,Noun,Adj,Vb,Det,Noun,Adj,Prep,Noun} # The light rain wets the red roofs of the village.
Il giardiniere ha potato le rose e ha tagliato l'erba. {Det,Noun,Vb,Vb,Det,Noun,Conj,Vb,Vb,Det,Noun} # The gardener pruned the roses and cut the grass.
Se il vento si calma, usciremo con la barca. {Conj,Det,Noun,Noun,Vb,Vb,Prep,Det,Noun} # If the wind dies down, we will go out in the boat.
La grandine ha rovinato i frutti del nostro albicocco. {Det,Noun,Vb,Vb,Det,Noun,Prep,Poss,Noun} # The hail ruined the fruit on our apricot tree.
Una volpe rossa attraversava la strada deserta all'alba. {Det,Noun,Adj,Vb,Det,Noun,Adj,Prep,Det,Noun} # A red fox was crossing the empty road at dawn.
In città l'aria è più calda che in campagna. {Prep,Noun,Det,Noun,Vb,Adv,Adj,Conj,Prep,Noun} # In the city the air is warmer than in the countryside.
Il bosco che vedi dalla finestra appartiene al comune. {Det,Noun,Noun,Vb,Prep,Noun,Vb,Prep,Noun} # The wood that you see from the window belongs to the municipality.

# health and the body
Il dottore mi ha prescritto uno sciroppo per la tosse. {Det,Noun,Noun,Vb,Vb,Det,Noun,Prep,Det,Noun} # The doctor prescribed me a cough syrup.
Ho un forte mal di testa da stamattina. {Vb,Det,Adj,Noun,Prep,Noun,Prep,Date} # I have had a bad headache since this morning.
La nonna deve prendere due pastiglie dopo ogni pasto. {Det,Noun,Vb,Vb,Val,Noun,Prep,Det,Noun} # Grandma has to take two tablets after every meal.
Mi sono tagliato il dito con un coltello affilato. {Noun,Vb,Vb,Det,Noun,Prep,Det,Noun,Adj} # I cut my finger with a sharp knife.
L'infermiera gentile ha misurato la febbre al bambino. {Det,Noun,Adj,Vb,Vb,Det,Noun,Prep,Noun} # The kind nurse took the child's temperature.
Dovresti bere molta acqua e dormire otto ore. {Vb,Vb,Det,Noun,Conj,Vb,Val,Noun} # You should drink a lot of water and sleep eight hours.
Il dentista ha curato un dente cariato a mio figlio. {Det,Noun,Vb,Vb,Det,Noun,Adj,Prep,Poss,Noun} # The dentist treated a decayed tooth for my son.
Dopo la corsa, le mie gambe erano stanche e pesanti. {Prep,Det,Noun,Det,Poss,Noun,Vb,Adj,Conj,Adj} # After the run, my legs were tired and heavy.
Mia madre cammina lentamente perché ha un ginocchio debole. {Poss,Noun,Vb,Adv,Conj,Vb,Det,Noun,Adj} # My mother walks slowly because she has a weak knee.
Il chirurgo che mi ha operato lavora in una clinica privata. {Det,Noun,Noun,Noun,Vb,Vb,Vb,Prep,Det,Noun,Adj} # The surgeon who operated on me works in a private clinic.
Faccio ginnastica tre volte alla settimana in una palestra moderna. {Vb,Noun,Val,Noun,Prep,Noun,Prep,Det,Noun,Adj} # I exercise three times a week in a modern gym.
Il paziente anziano respira meglio dopo la terapia. {Det,Noun,Adj,Vb,Adv,Prep,Det,Noun} # The elderly patient breathes better after the therapy.
Ho comprato una crema solare e dei cerotti in farmacia. {Vb,Vb,Det,Noun,Adj,Conj,Det,Noun,Prep,Noun} # I bought a sun cream and some plasters at the pharmacy.
Se hai la gola infiammata, devi parlare poco. {Conj,Vb,Det,Noun,Adj,Vb,Vb,Adv} # If you have a sore throat, you must talk little.
La ferita sul braccio sinistro sta guarendo bene. {Det,Noun,Prep,Noun,Adj,Vb,Vb,Adv} # The wound on the left arm is healing well.
Mio nonno porta gli occhiali spessi e un apparecchio acustico. {Poss,Noun,Vb,Det,Noun,Adj,Conj,Det,Noun,Adj} # My grandfather wears thick glasses and a hearing aid.
Mi sento debole perché non ho mangiato niente. {Noun,Vb,Adj,Conj,Negative,Vb,Vb,Noun} # I feel weak because I have not eaten anything.
Il medico di famiglia visita i pazienti ogni mattina. {Det,Noun,Prep,Noun,Vb,Det,Noun,Det,Noun} # The family doctor sees patients every morning.
Ho dormito male e adesso ho gli occhi rossi. {Vb,Vb,Adv,Conj,Adv,Vb,Det,Noun,Adj} # I slept badly and now my eyes are red.
La bambina ha la pelle delicata e i capelli ricci. {Det,Noun,Vb,Det,Noun,Adj,Conj,Det,Noun,Adj} # The little girl has delicate skin and curly hair.
Dobbiamo lavarci bene le mani con il sapone liquido. {Vb,Vb,Adv,Det,Noun,Prep,Det,Noun,Adj} # We have to wash our hands well with liquid soap.
L'ambulanza è arrivata rapidamente davanti alla scuola. {Det,Noun,Vb,Vb,Adv,Adv,Prep,Noun} # The ambulance arrived quickly in front of the school.
Il farmacista mi ha dato delle gocce per le orecchie. {Det,Noun,Noun,Vb,Vb,Det,Noun,Prep,Det,Noun} # The pharmacist gave me some ear drops.
Sto meglio da quando ho smesso di fumare. {Vb,Adv,Prep,Conj,Vb,Vb,Prep,Vb} # I have felt better since I stopped smoking.
Ho la schiena rigida dopo una giornata lunga in ufficio. {Vb,Det,Noun,Adj,Prep,Det,Noun,Adj,Prep,Noun} # My back is stiff after a long day at the office.

# shopping and money
Ho comprato una giacca elegante in un negozio del centro. {Vb,Vb,Det,Noun,Adj,Prep,Det,Noun,Prep,Noun} # I bought an elegant jacket in a shop downtown.
Questi pantaloni neri sono troppo stretti per me. {Det,Noun,Adj,Vb,Adv,Adj,Prep,Noun} # These black trousers are too tight for me.
La commessa mi ha mostrato tre borse di pelle marrone. {Det,Noun,Noun,Vb,Vb,Val,Noun,Prep,Noun,Adj} # The shop assistant showed me three brown leather bags.
Il supermercato vicino a casa vende frutta fresca ogni giorno. {Det,Noun,Adv,Prep,Noun,Vb,Noun,Adj,Det,Noun} # The supermarket near home sells fresh fruit every day.
Vorrei provare quelle scarpe grigie con il tacco basso. {Vb,Vb,Det,Noun,Adj,Prep,Det,Noun,Adj} # I would like to try on those grey shoes with the low heel.
Abbiamo speso troppi soldi per i regali di compleanno. {Vb,Vb,Det,Noun,Prep,Det,Noun,Prep,Noun} # We spent too much money on birthday presents.
Il prezzo della benzina è aumentato molto questa settimana. {Det,Noun,Prep,Noun,Vb,Vb,Adv,Det,Noun} # The price of petrol went up a lot this week.
Mia moglie ha scelto un cappotto lungo e una sciarpa di lana. {Poss,Noun,Vb,Vb,Det,Noun,Adj,Conj,Det,Noun,Prep,Noun} # My wife chose a long coat and a wool scarf.
Il mercato all'aperto apre il martedì e il sabato. {Det,Noun,Prep,Det,Noun,Vb,Det,Date,Conj,Det,Date} # The open-air market opens on Tuesdays and Saturdays.
Posso pagare con la carta o preferisce i contanti? {Vb,Vb,Prep,Det,Noun,Conj,Vb,Det,Noun} # Can I pay by card or do you prefer cash?
Questa gonna costa meno di quella camicia a righe. {Det,Noun,Vb,Adv,Prep,Det,Noun,Prep,Noun} # This skirt costs less than that striped shirt.
Il libraio ha messo i romanzi nuovi in vetrina. {Det,Noun,Vb,Vb,Det,Noun,Adj,Prep,Noun} # The bookseller put the new novels in the window.
Cerco un regalo originale per il compleanno di mia zia. {Vb,Det,Noun,Adj,Prep,Det,Noun,Prep,Poss,Noun} # I am looking for an original present for my aunt's birthday.
La cassiera ha contato le monete e mi ha dato il resto. {Det,Noun,Vb,Vb,Det,Noun,Conj,Noun,Vb,Vb,Det,Noun} # The cashier counted the coins and gave me the change.
Se trovo uno sconto buono, compro anche i guanti. {Conj,Vb,Det,Noun,Adj,Vb,Adv,Det,Noun} # If I find a good discount, I will buy the gloves too.
Il gioielliere ripara orologi antichi e collane d'argento. {Det,Noun,Vb,Noun,Adj,Conj,Noun,Prep,Noun} # The jeweller repairs antique watches and silver necklaces.
Abbiamo ordinato un materasso nuovo che arriverà giovedì. {Vb,Vb,Det,Noun,Adj,Noun,Vb,Date} # We ordered a new mattress that will arrive on Thursday.
I saldi estivi cominciano il primo sabato di luglio. {Det,Noun,Adj,Vb,Det,Val,Date,Prep,Date} # The summer sales start on the first Saturday of July.
Il cliente arrabbiato ha restituito il televisore difettoso. {Det,Noun,Adj,Vb,Vb,Det,Noun,Adj} # The angry customer returned the faulty television.
Ho risparmiato molto denaro per comprare una moto usata. {Vb,Vb,Det,Noun,Prep,Vb,Det,Noun,Adj} # I saved a lot of money to buy a used motorbike.
La panetteria all'angolo vende dei biscotti buonissimi. {Det,Noun,Prep,Det,Noun,Vb,Det,Noun,Adj} # The bakery on the corner sells really good biscuits.
Mio padre confronta sempre i prezzi di due o tre negozi. {Poss,Noun,Vb,Adv,Det,Noun,Prep,Val,Conj,Val,Noun} # My father always compares the prices of two or three shops.
Il vestito verde che hai provato ti sta molto bene. {Det,Noun,Adj,Noun,Vb,Vb,Noun,Vb,Adv,Adv} # The green dress that you tried on suits you very well.
Abbiamo cambiato cento euro in banca stamattina. {Vb,Vb,Val,Noun,Prep,Noun,Date} # We exchanged a hundred euros at the bank this morning.
Il calzolaio ha riparato le mie scarpe in due giorni. {Det,Noun,Vb,Vb,Det,Poss,Noun,Prep,Val,Noun} # The cobbler repaired my shoes in two days.

# family and friends
I miei nonni vivono in una casa grande in campagna. {Det,Poss,Noun,Vb,Prep,Det,Noun,Adj,Prep,Noun} # My grandparents live in a big house in the countryside.
Mia cugina si è sposata con un ragazzo simpatico di Napoli. {Poss,Noun,Noun,Vb,Vb,Prep,Det,Noun,Adj,Prep,Noun} # My cousin married a nice guy from Naples.
Il fratello maggiore di Giulia suona la chitarra in un gruppo. {Det,Noun,Adj,Prep,Noun,Vb,Det,Noun,Prep,Det,Noun} # Giulia's older brother plays the guitar in a band.
Abbiamo festeggiato il compleanno della zia con una torta enorme. {Vb,Vb,Det,Noun,Prep,Noun,Prep,Det,Noun,Adj} # We celebrated our aunt's birthday with a huge cake.
Mio nipote piccolo ha cominciato a camminare la settimana scorsa. {Poss,Noun,Adj,Vb,Vb,Prep,Vb,Det,Noun,Adj} # My little nephew started walking last week.
I nostri amici ci hanno invitato a cena sabato sera. {Det,Poss,Noun,Noun,Vb,Vb,Prep,Noun,Date,Noun} # Our friends invited us to dinner on Saturday evening.
Mia madre telefona a sua sorella quasi ogni giorno. {Poss,Noun,Vb,Prep,Poss,Noun,Adv,Det,Noun} # My mother phones her sister almost every day.
Quando ero bambino, giocavo spesso con i miei cugini. {Conj,Vb,Noun,Vb,Adv,Prep,Det,Poss,Noun} # When I was a child, I often played with my cousins.
La moglie di mio fratello insegna inglese in una scuola media. {Det,Noun,Prep,Poss,Noun,Vb,Noun,Prep,Det,Noun,Adj} # My brother's wife teaches English in a middle school.
Il nonno racconta sempre storie divertenti della sua giovinezza. {Det,Noun,Vb,Adv,Noun,Adj,Prep,Poss,Noun} # Grandpa always tells funny stories from his youth.
I gemelli hanno gli occhi azzurri e i capelli biondi. {Det,Noun,Vb,Det,Noun,Adj,Conj,Det,Noun,Adj} # The twins have blue eyes and blond hair.
Mio marito ed io abbiamo adottato un cane anziano. {Poss,Noun,Conj,Noun,Vb,Vb,Det,Noun,Adj} # My husband and I adopted an elderly dog.
La bambina che gioca in giardino è la figlia dei vicini. {Det,Noun,Noun,Vb,Prep,Noun,Vb,Det,Noun,Prep,Noun} # The little girl who is playing in the garden is the neighbours' daughter.
Mia suocera cucina meglio di tutte le sue amiche. {Poss,Noun,Vb,Adv,Prep,Det,Det,Poss,Noun} # My mother-in-law cooks better than all her friends.
Domenica prossima andremo a trovare i parenti di mio padre. {Date,Adj,Vb,Prep,Vb,Det,Noun,Prep,Poss,Noun} # Next Sunday we will go to visit my father's relatives.
Il mio migliore amico si è trasferito in un'altra città. {Det,Poss,Adj,Noun,Noun,Vb,Vb,Prep,Det,Adj,Noun} # My best friend moved to another city.
I genitori di Paolo sono persone gentili e generose. {Det,Noun,Prep,Noun,Vb,Noun,Adj,Conj,Adj} # Paolo's parents are kind and generous people.
Mia sorella minore è più alta di me. {Poss,Noun,Adj,Vb,Adv,Adj,Prep,Noun} # My younger sister is taller than me.
Lo zio ha regalato una bicicletta rossa a mio figlio. {Det,Noun,Vb,Vb,Det,Noun,Adj,Prep,Poss,Noun} # My uncle gave my son a red bicycle.
Ci vediamo spesso perché abitiamo nello stesso palazzo. {Noun,Vb,Adv,Conj,Vb,Prep,Adj,Noun} # We see each other often because we live in the same building.
La nonna sta cucendo un vestito leggero per la nipote. {Det,Noun,Vb,Vb,Det,Noun,Adj,Prep,Det,Noun} # Grandma is sewing a light dress for her granddaughter.
Mio cognato parla poco, ma ascolta tutti con pazienza. {Poss,Noun,Vb,Adv,Conj,Vb,Noun,Prep,Noun} # My brother-in-law says little, but he listens to everyone patiently.
I bambini hanno abbracciato il papà quando è tornato. {Det,Noun,Vb,Vb,Det,Noun,Conj,Vb,Vb} # The children hugged their dad when he came back.
La mia amica d'infanzia mi scrive lunghe lettere. {Det,Poss,Noun,Prep,Noun,Noun,Vb,Adj,Noun} # My childhood friend writes me long letters.
Tutta la famiglia si riunisce a casa nostra per le feste. {Det,Det,Noun,Noun,Vb,Prep,Noun,Poss,Prep,Det,Noun} # The whole family gathers at our house for the holidays.

# around town and free time
Il nuovo cinema del quartiere proietta film stranieri il giovedì. {Det,Adj,Noun,Prep,Noun,Vb,Noun,Adj,Det,Date} # The new neighbourhood cinema shows foreign films on Thursdays.
Abbiamo passeggiato lungo il fiume verso il ponte di pietra. {Vb,Vb,Prep,Det,Noun,Prep,Det,Noun,Prep,Noun} # We walked along the river toward the stone bridge.
La squadra locale ha vinto la partita con tre gol. {Det,Noun,Adj,Vb,Vb,Det,Noun,Prep,Val,Noun} # The local team won the match with three goals.
Mio figlio sta imparando a suonare il violino. {Poss,Noun,Vb,Vb,Prep,Vb,Det,Noun} # My son is learning to play the violin.
Il sindaco ha inaugurato un parco pubblico vicino alla stazione. {Det,Noun,Vb,Vb,Det,Noun,Adj,Adv,Prep,Noun} # The mayor opened a public park near the station.
Ogni domenica i pensionati giocano a carte in piazza. {Det,Date,Det,Noun,Vb,Prep,Noun,Prep,Noun} # Every Sunday the pensioners play cards in the square.
Ho letto un romanzo giallo che mi è piaciuto molto. {Vb,Vb,Det,Noun,Adj,Noun,Noun,Vb,Vb,Adv} # I read a detective novel that I liked a lot.
La biblioteca comunale organizza una mostra di fotografie antiche. {Det,Noun,Adj,Vb,Det,Noun,Prep,Noun,Adj} # The public library is organising an exhibition of old photographs.
Stasera andiamo a teatro con i colleghi di mia moglie. {Date,Vb,Prep,Noun,Prep,Det,Noun,Prep,Poss,Noun} # Tonight we are going to the theatre with my wife's colleagues.
I ragazzi nuotano in piscina due volte alla settimana. {Det,Noun,Vb,Prep,Noun,Val,Noun,Prep,Noun} # The kids swim in the pool twice a week.
Il pittore ha dipinto un paesaggio marino su una tela grande. {Det,Noun,Vb,Vb,Det,Noun,Adj,Prep,Det,Noun,Adj} # The painter painted a seascape on a large canvas.
Il vigile dirige il traffico davanti alla scuola elementare. {Det,Noun,Vb,Det,Noun,Adv,Prep,Noun,Adj} # The traffic officer directs traffic in front of the primary school.
Mentre aspettavo l'autobus, ho incontrato un vecchio compagno. {Conj,Vb,Det,Noun,Vb,Vb,Det,Adj,Noun} # While I was waiting for the bus, I met an old classmate.
Il coro della chiesa canterà una canzone tradizionale. {Det,Noun,Prep,Noun,Vb,Det,Noun,Adj} # The church choir will sing a traditional song.
Abbiamo guardato un documentario interessante sugli oceani. {Vb,Vb,Det,Noun,Adj,Prep,Noun} # We watched an interesting documentary about the oceans.
La piazza principale era piena di gente allegra. {Det,Noun,Adj,Vb,Adj,Prep,Noun,Adj} # The main square was full of cheerful people.
Mio fratello colleziona monete rare e francobolli vecchi. {Poss,Noun,Vb,Noun,Adj,Conj,Noun,Adj} # My brother collects rare coins and old stamps.
Il ristorante dove abbiamo mangiato ha una terrazza panoramica. {Det,Noun,Adv,Vb,Vb,Vb,Det,Noun,Adj} # The restaurant where we ate has a terrace with a view.
I bambini costruiscono un pupazzo di neve nel cortile. {Det,Noun,Vb,Det,Noun,Prep,Noun,Prep,Noun} # The children are building a snowman in the courtyard.
Vogliamo vedere la partita, ma non abbiamo i biglietti. {Vb,Vb,Det,Noun,Conj,Negative,Vb,Det,Noun} # We want to see the match, but we do not have tickets.
La banda musicale suona nella piazza durante la festa del paese. {Det,Noun,Adj,Vb,Prep,Noun,Prep,Det,Noun,Prep,Noun} # The band plays in the square during the village festival.
Ho cominciato a correre ogni mattina nel parco. {Vb,Vb,Prep,Vb,Det,Noun,Prep,Noun} # I have started running every morning in the park.
Quale film volete vedere stasera al cinema? {QuestionWord,Noun,Vb,Vb,Date,Prep,Noun} # Which film do you want to see tonight at the cinema?
Perché non andiamo al lago con le biciclette domani? {QuestionWord,Negative,Vb,Prep,Noun,Prep,Det,Noun,Date} # Why don't we go to the lake by bike tomorrow?
Dove hai messo le chiavi della macchina nuova? {QuestionWord,Vb,Vb,Det,Noun,Prep,Noun,Adj} # Where did you put the keys to the new car?
`

test('tagger-spec:', function (t) {
  nlp.assertSpec(t, spec, here)
  t.end()
})
