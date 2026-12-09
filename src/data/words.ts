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
moon mean main man men mine noon soon loon soup seep sap sip sop zoo fun food feed fed foot fat fit
car care core cur star stir stare park perk pork farm firm form fork fake folk horn hen torn turn
born burn barn bean been bin cow caw cue cow down dawn den din coin cone corn can boil bowl ball bull
hammer letter litter latter latte nite night light lite high hey hay hoy
`
  .split(/\s+/)
  .filter(Boolean);
