// Spelling lists, following the England Year 1 curriculum.
// The tricky part of each word is in [square brackets]. It is the bit that
// gets highlighted and blanked out in "missing letters".

type Raw = [marked: string, sentence: string];

export interface WordLevel {
  title: string;
  words: Raw[];
  startTier?: number;
}

export const SOUND_SWAMP: WordLevel[] = [
  {
    title: 'The "sh" sound',
    words: [
      ['[sh]ip', 'The pirate ship sailed away.'],
      ['[sh]op', 'We went to the shop for milk.'],
      ['fi[sh]', 'A fish swims in the pond.'],
      ['di[sh]', 'Put the food in the dish.'],
      ['[sh]ell', 'I found a shell on the beach.'],
      ['ru[sh]', 'We had to rush to school.'],
      ['wi[sh]', 'Make a wish on a star.'],
      ['[sh]ed', 'The bike is in the shed.'],
    ],
  },
  {
    title: 'The "ch" sound',
    words: [
      ['[ch]ip', 'I would like a chip with my fish.'],
      ['[ch]in', 'Grandad has a beard on his chin.'],
      ['mu[ch]', 'Thank you very much.'],
      ['ri[ch]', 'The king was very rich.'],
      ['[ch]op', 'Chop the carrots into little bits.'],
      ['[ch]at', "Let's have a chat."],
      ['lun[ch]', 'We had sandwiches for lunch.'],
      ['su[ch]', 'It was such a sunny day.'],
    ],
  },
  {
    title: 'The "th" sound',
    words: [
      ['[th]is', 'This is my rocket.'],
      ['[th]at', 'Look at that star!'],
      ['[th]em', 'I gave them a sticker.'],
      ['[th]en', 'First we eat, then we play.'],
      ['wi[th]', 'Come and play with me.'],
      ['mo[th]', 'A moth flew to the light.'],
      ['[th]in', 'The stick is long and thin.'],
      ['ba[th]', 'I splash in the bath.'],
    ],
  },
  {
    title: '"ng" and "nk"',
    words: [
      ['ri[ng]', 'The phone began to ring.'],
      ['si[ng]', "Let's sing a song."],
      ['lo[ng]', 'The snake is very long.'],
      ['ki[ng]', 'The king has a gold crown.'],
      ['ba[ng]', 'The door shut with a bang.'],
      ['pi[nk]', 'The flamingo is pink.'],
      ['ba[nk]', 'Mum went to the bank.'],
      ['thi[nk]', 'I think it will rain.'],
    ],
  },
  {
    title: '"ai" and "ee"',
    words: [
      ['r[ai]n', 'Put your coat on, it might rain.'],
      ['t[ai]l', 'The dog wagged its tail.'],
      ['p[ai]nt', "Let's paint a picture."],
      ['w[ai]t', 'Please wait for me!'],
      ['s[ee]', 'I can see the moon.'],
      ['tr[ee]', 'A bird sat in the tree.'],
      ['f[ee]t', 'I have two feet.'],
      ['sl[ee]p', 'Time to go to sleep.'],
    ],
  },
  {
    title: '"igh" and "oa"',
    words: [
      ['n[igh]t', 'The stars come out at night.'],
      ['l[igh]t', 'Turn on the light.'],
      ['h[igh]', 'The rocket flew up high.'],
      ['r[igh]t', 'Put up your right hand.'],
      ['b[oa]t', 'We sailed in a boat.'],
      ['c[oa]t', 'Put on your coat.'],
      ['r[oa]d', 'Stop at the side of the road.'],
      ['s[oa]p', 'Wash your hands with soap.'],
    ],
  },
  {
    title: 'The "oo" sounds',
    words: [
      ['m[oo]n', 'The moon is bright tonight.'],
      ['f[oo]d', 'Space food comes in packets.'],
      ['z[oo]', 'We saw a lion at the zoo.'],
      ['sp[oo]n', 'Eat your soup with a spoon.'],
      ['b[oo]k', 'Read a book with me.'],
      ['l[oo]k', 'Look out of the window.'],
      ['g[oo]d', 'You are a good friend.'],
      ['f[oo]t', 'Kick the ball with your foot.'],
    ],
  },
  {
    title: '"ar" and "or"',
    words: [
      ['c[ar]', 'Dad drove the car.'],
      ['st[ar]', 'Twinkle, twinkle, little star.'],
      ['p[ar]k', "Let's play in the park."],
      ['f[ar]m', 'Cows live on a farm.'],
      ['f[or]k', 'Eat with a knife and fork.'],
      ['h[or]n', 'The car beeped its horn.'],
      ['st[or]m', 'There was thunder in the storm.'],
      ['sp[or]t', 'Football is my favourite sport.'],
    ],
  },
  {
    title: '"ur", "ow", "oi" and "er"',
    words: [
      ['t[ur]n', 'It is your turn.'],
      ['b[ur]n', 'The sun can burn your skin.'],
      ['c[ow]', 'The cow says moo.'],
      ['d[ow]n', 'Sit down, please.'],
      ['c[oi]n', 'I found a shiny coin.'],
      ['b[oi]l', 'Boil the water for tea.'],
      ['hamm[er]', 'Hit the nail with a hammer.'],
      ['lett[er]', 'I wrote a letter to Grandma.'],
    ],
  },
];

export const TRICKY_TOWERS: WordLevel[] = [
  {
    title: 'the, to, do, no, go, so',
    words: [
      ['th[e]', 'The cat is asleep.'],
      ['t[o]', 'We are going to the park.'],
      ['d[o]', 'What do you want to play?'],
      ['n[o]', 'No, thank you.'],
      ['g[o]', 'Ready, steady, go!'],
      ['s[o]', 'I am so happy.'],
    ],
  },
  {
    title: 'he, she, we, me, be, my',
    words: [
      ['h[e]', 'He is my brother.'],
      ['sh[e]', 'She is my sister.'],
      ['w[e]', 'We love space!'],
      ['m[e]', 'Can you help me?'],
      ['b[e]', 'I want to be an astronaut.'],
      ['m[y]', 'This is my rocket.'],
    ],
  },
  {
    title: 'was, is, his, has, by',
    words: [
      ['w[a]s', 'It was a sunny day.'],
      ['i[s]', 'The sky is blue.'],
      ['hi[s]', 'Grandad lost his hat.'],
      ['ha[s]', 'The cat has a long tail.'],
      ['b[y]', 'Come and sit by me.'],
    ],
  },
  {
    title: 'you, your, they, are, were',
    words: [
      ['y[ou]', 'Thank you for helping.'],
      ['y[our]', 'Is this your coat?'],
      ['th[ey]', 'They went to the beach.'],
      ['[are]', 'We are going to space.'],
      ['w[ere]', 'We were very happy.'],
    ],
  },
  {
    title: 'said, says, of, here, there',
    words: [
      ['s[ai]d', '"Hello," said the alien.'],
      ['s[ay]s', 'Mum says it is time for bed.'],
      ['o[f]', 'I have a box of crayons.'],
      ['h[ere]', 'Come here, please.'],
      ['th[ere]', 'Put the box over there.'],
    ],
  },
  {
    title: 'where, love, come, some, one',
    words: [
      ['wh[ere]', 'Where is my teddy?'],
      ['l[o]ve', 'I love my family.'],
      ['c[o]me', 'Come and see the rocket!'],
      ['s[o]me', 'Would you like some cake?'],
      ['[o]ne', 'I have one nose.'],
    ],
  },
  {
    title: 'once, ask, today, put, push',
    words: [
      ['[o]nce', 'Once upon a time, there was a dragon.'],
      ['[a]sk', 'Ask a grown-up to help.'],
      ['tod[ay]', 'Today is a great day.'],
      ['p[u]t', 'Put your shoes on.'],
      ['p[u]sh', 'Push the door to open it.'],
    ],
  },
  {
    title: 'pull, full, house, our, school',
    words: [
      ['p[u]ll', 'Pull the rope hard.'],
      ['f[u]ll', 'My tummy is full.'],
      ['h[ou]se', 'We live in a red house.'],
      ['o[ur]', 'This is our garden.'],
      ['s[ch]ool', 'I love my school.'],
    ],
  },
  {
    title: 'Super tricky words',
    startTier: 1,
    words: [
      ['fr[ie]nd', 'My best friend lives next door.'],
      ['s[ai]d', '"Hello," said the alien.'],
      ['th[ey]', 'They went to the beach.'],
      ['wh[ere]', 'Where is my teddy?'],
      ['[o]nce', 'Once upon a time, there was a dragon.'],
      ['s[ch]ool', 'I love my school.'],
      ['c[o]me', 'Come and see the rocket!'],
      ['w[ere]', 'We were very happy.'],
    ],
  },
];

export const VOWEL_VOLCANO: WordLevel[] = [
  {
    title: '"ai" and "ay"',
    words: [
      ['d[ay]', 'It is a lovely day.'],
      ['pl[ay]', 'Come out to play.'],
      ['w[ay]', 'Which way shall we go?'],
      ['st[ay]', 'Stay close to me.'],
      ['cl[ay]', 'I made a pot out of clay.'],
      ['tr[ai]n', 'The train is at the station.'],
      ['sn[ai]l', 'A snail has a shell on its back.'],
      ['br[ai]n', 'Use your clever brain.'],
    ],
  },
  {
    title: 'Magic e: "a-e"',
    words: [
      ['c[ake]', 'I blew out the candles on my cake.'],
      ['m[ake]', "Let's make a rocket."],
      ['t[ake]', 'Take your bag with you.'],
      ['g[ame]', 'This is my favourite game.'],
      ['n[ame]', 'What is your name?'],
      ['sn[ake]', 'A snake slid through the grass.'],
      ['sp[ace]', 'The rocket flew into space.'],
      ['g[ate]', 'Please shut the gate.'],
    ],
  },
  {
    title: '"ee" and "ea"',
    words: [
      ['gr[ee]n', 'The grass is green.'],
      ['thr[ee]', 'I can see three stars.'],
      ['w[ee]k', 'There are seven days in a week.'],
      ['qu[ee]n', 'The queen wore a crown.'],
      ['s[ea]', 'We swam in the sea.'],
      ['t[ea]m', 'We play as a team.'],
      ['dr[ea]m', 'I had a dream about space.'],
      ['b[ea]ch', 'We dug in the sand at the beach.'],
    ],
  },
  {
    title: 'Magic e: "i-e"',
    words: [
      ['t[ime]', 'What time is it?'],
      ['l[ike]', 'I like chocolate.'],
      ['b[ike]', 'I can ride my bike.'],
      ['f[ive]', 'I have five fingers on this hand.'],
      ['n[ine]', 'Nine comes after eight.'],
      ['l[ine]', 'Stand in a line.'],
      ['r[ide]', 'Can I ride on the rocket?'],
      ['sm[ile]', 'You have a big smile.'],
    ],
  },
  {
    title: '"oa" and "ow"',
    words: [
      ['g[oa]l', 'He kicked the ball into the goal.'],
      ['t[oa]d', 'A toad sat on a log.'],
      ['fl[oa]t', 'Astronauts float in space.'],
      ['t[oa]st', 'I had toast for breakfast.'],
      ['sn[ow]', 'We made a snowman out of snow.'],
      ['gr[ow]', 'Plants grow in the sun.'],
      ['sl[ow]', 'A snail is very slow.'],
      ['yell[ow]', 'The sun looks yellow.'],
    ],
  },
  {
    title: 'Magic e: "o-e" and "u-e"',
    words: [
      ['h[ome]', "It's time to go home."],
      ['b[one]', 'The dog hid his bone.'],
      ['r[ope]', 'Climb up the rope.'],
      ['n[ose]', 'My nose is cold.'],
      ['st[one]', 'I threw a stone in the pond.'],
      ['c[ube]', 'A cube has six faces.'],
      ['t[ube]', 'The paint is in a tube.'],
      ['t[une]', 'I can hum a tune.'],
    ],
  },
  {
    title: '"ir", "ur" and "er"',
    words: [
      ['b[ir]d', 'A bird sang in the tree.'],
      ['g[ir]l', 'The girl ran fast.'],
      ['sh[ir]t', 'He put on a clean shirt.'],
      ['th[ir]d', 'I came third in the race.'],
      ['n[ur]se', 'The nurse was very kind.'],
      ['h[ur]t', 'I fell and hurt my knee.'],
      ['sist[er]', 'My sister is funny.'],
      ['und[er]', 'The cat is under the bed.'],
    ],
  },
  {
    title: '"ou" and "ow"',
    words: [
      ['[ou]t', "Let's go out to play."],
      ['ab[ou]t', 'Tell me about your day.'],
      ['m[ou]th', 'Open your mouth wide.'],
      ['r[ou]nd', 'The moon is round.'],
      ['cl[ou]d', 'There is a cloud in the sky.'],
      ['n[ow]', 'It is time to go now.'],
      ['br[ow]n', 'The bear is brown.'],
      ['t[ow]n', 'We went to the shops in town.'],
    ],
  },
  {
    title: '"ue" and "ew"',
    words: [
      ['bl[ue]', 'The sky is blue.'],
      ['tr[ue]', 'Is that story true?'],
      ['gl[ue]', 'Stick it down with glue.'],
      ['resc[ue]', 'The firefighter came to the rescue.'],
      ['n[ew]', 'I have a new coat.'],
      ['gr[ew]', 'The plant grew very tall.'],
      ['ch[ew]', 'Chew your food well.'],
      ['scr[ew]', 'Turn the screw to make it tight.'],
    ],
  },
  {
    title: '"air" and "ear"',
    words: [
      ['ch[air]', 'Sit on your chair.'],
      ['st[air]s', 'Walk up the stairs.'],
      ['f[air]y', 'The fairy had tiny wings.'],
      ['n[ear]', 'We live near the park.'],
      ['y[ear]', 'There are twelve months in a year.'],
      ['cl[ear]', 'The water is clear.'],
      ['b[ear]d', 'Grandad has a long beard.'],
      ['d[ear]', 'Start your letter with the word dear.'],
    ],
  },
];

export const WORD_BUILDER: WordLevel[] = [
  {
    title: 'Adding "-s" and "-es"',
    words: [
      ['cat[s]', 'Two cats sat on the wall.'],
      ['dog[s]', 'The dogs ran in the park.'],
      ['star[s]', 'I can see lots of stars.'],
      ['rocket[s]', 'The rockets are ready.'],
      ['box[es]', 'The toys are in the boxes.'],
      ['fox[es]', 'Two foxes ran by.'],
      ['wish[es]', 'The genie gave me three wishes.'],
      ['bus[es]', 'The buses are red.'],
    ],
  },
  {
    title: 'Adding "-ing"',
    words: [
      ['jump[ing]', 'The frog is jumping.'],
      ['play[ing]', 'We are playing a game.'],
      ['look[ing]', 'I am looking for my shoe.'],
      ['help[ing]', 'Thank you for helping.'],
      ['fly[ing]', 'The rocket is flying to the moon.'],
      ['read[ing]', 'I am reading a book.'],
      ['build[ing]', 'We are building a rocket.'],
      ['sleep[ing]', 'Shh, the baby is sleeping.'],
    ],
  },
  {
    title: 'Adding "-ed"',
    words: [
      ['jump[ed]', 'She jumped over the puddle.'],
      ['play[ed]', 'We played outside.'],
      ['look[ed]', 'I looked up at the stars.'],
      ['help[ed]', 'He helped me to tidy up.'],
      ['want[ed]', 'I wanted an ice cream.'],
      ['land[ed]', 'The rocket landed on the moon.'],
      ['paint[ed]', 'I painted a picture.'],
      ['wish[ed]', 'I wished on a star.'],
    ],
  },
  {
    title: 'Adding "-er" and "-est"',
    words: [
      ['fast[er]', 'A rocket is faster than a car.'],
      ['fast[est]', 'I am the fastest runner.'],
      ['tall[er]', 'Dad is taller than me.'],
      ['tall[est]', 'That is the tallest tower.'],
      ['long[er]', 'My pencil is longer than yours.'],
      ['long[est]', 'That is the longest snake.'],
      ['small[er]', 'A mouse is smaller than a cat.'],
      ['quick[est]', 'Which way is the quickest?'],
    ],
  },
  {
    title: 'Starting with "un-"',
    words: [
      ['[un]do', 'Can you undo this button?'],
      ['[un]lock', 'Unlock the door with the key.'],
      ['[un]zip', 'Unzip your coat.'],
      ['[un]pack', "Let's unpack the bags."],
      ['[un]fair', 'That game was unfair.'],
      ['[un]kind', 'It is unkind to push.'],
      ['[un]well', 'I stayed in bed because I felt unwell.'],
      ['[un]happy', 'The baby is unhappy.'],
    ],
  },
  {
    title: 'Snap two words together',
    words: [
      ['rainb[ow]', 'A rainbow has lots of colours.'],
      ['sn[ow]man', 'The snowman has a carrot nose.'],
      ['f[oo]tball', "Let's play football."],
      ['bedr[oo]m', 'My toys are in my bedroom.'],
      ['starfi[sh]', 'I found a starfish on the beach.'],
      ['cupc[ake]', 'I ate a cupcake.'],
      ['popc[or]n', 'We had popcorn at the cinema.'],
      ['sunsh[ine]', 'We played in the sunshine.'],
    ],
  },
  {
    title: 'Even bigger words',
    words: [
      ['moonl[igh]t', 'The owl flew in the moonlight.'],
      ['playgr[ou]nd', 'We ran around the playground.'],
      ['toothbru[sh]', 'Put toothpaste on your toothbrush.'],
      ['b[ir]thday', 'Happy birthday to you!'],
      ['panc[ake]', 'I like lemon on my pancake.'],
      ['lun[ch]box', 'My sandwich is in my lunchbox.'],
      ['n[ote]book', 'Write it in your notebook.'],
      ['sn[ow]ball', 'He threw a snowball.'],
    ],
  },
  {
    title: 'Days of the week',
    words: [
      ['M[o]nday', 'We go back to school on Monday.'],
      ['T[ue]sday', 'Tuesday comes after Monday.'],
      ['W[ednes]day', 'Wednesday is in the middle of the week.'],
      ['Th[ur]sday', 'Thursday comes before Friday.'],
      ['Fr[i]day', 'Friday is the last day of the school week.'],
      ['Sat[ur]day', 'There is no school on Saturday.'],
      ['S[u]nday', 'Sunday comes after Saturday.'],
    ],
  },
  {
    title: 'Number words',
    words: [
      ['[o]ne', 'I have one nose.'],
      ['tw[o]', 'I have two feet.'],
      ['thr[ee]', 'I can see three stars.'],
      ['f[ou]r', 'A dog has four legs.'],
      ['f[ive]', 'I have five fingers on this hand.'],
      ['s[i]x', 'An insect has six legs.'],
      ['s[e]ven', 'There are seven days in a week.'],
      ['[eigh]t', 'A spider has eight legs.'],
      ['n[ine]', 'Nine comes after eight.'],
      ['t[e]n', 'I can count to ten.'],
    ],
  },
];

/**
 * Real words that must never be shown as a "wrong" spelling, because a fake
 * spelling can accidentally make one (e.g. "see" -> "sea", "he" -> "hi").
 */
export const EXTRA_REAL_WORDS = `
a ah am an as at be bee by bye buy do doe due dew go ha he hi her hey ho hoe i in is it
ma me mo my no oh on or ow owe so us we wee ye yo you yew ewe
are air hair hare her hire here hear there their where wear ware were wore war for four fore
sea see too two to toe tow sew sow sun son blue blew know new knew nose knows ate eight
mail male pair pear pare right write rite road rode rowed sail sale seen scene stair stare tale tail
wait weight way weigh week weak which witch wood would hole whole meet meat red read reed plain plane
flour flower pain pane peace piece die dye fair fare heel heal hay rain rein reign feet feat
off of pot pat posh pool pal fool fall fell fill full pull poll pill same sum some come came
done dune one won once ounce our hour ask tusk shop chop ship chip sheep cheap shin chin shed
sing sang song sung ring rang rung long lung king bang bank pink think thank thing thin then them
that this those these with bath both moth math path cot coat cat cut boot boat bat but bit beat bet
sell sad hose cop bad vat fen fin dis lit nit pant ban bag rig rink sink sin kin kink ping hiss spun cold clod short
ton tan tin tun stares deer noes tod toed teem beech bran con don rod bot tern mush pall lave gait moonlit norse sis log ran
moon mean main man men mine noon soon loon soup seep sap sip sop zoo fun food feed fed foot fat fit
car care core cur star stir stare park perk pork farm firm form fork fake folk horn hen torn turn
born burn barn bean been bin cow caw cue cow down dawn den din coin cone corn can boil bowl ball bull
hammer letter litter latter latte nite night light lite high hey hay hoy
`
  .split(/\s+/)
  .filter(Boolean);

/** Rude or unkind words that a made-up spelling could land on by accident. */
export const NEVER_SHOW = `
sex shat tit tits bum bums poo poos pee pees wee arse ass shit shite crap piss fuk fuck fuc cum cock cok dick dik cunt cont
twat slut slag tart prick prik fag fags hell damn dam boob boobs anus rape raped nob knob git sod bog fart turd die dead kill hate
`
  .split(/\s+/)
  .filter(Boolean);
