# Star Explorer 🚀

A space-themed maths and spelling game for a Year 1 child. He flies a rocket between planets, and each planet has 10 levels. Levels earn stars (rocket fuel) and coins, which he can spend in the Rocket Workshop.

See [PLAN.md](PLAN.md) for the full plan and later stages.

## What's in the game

| Part | Details |
|---|---|
| **Number Nebula** (maths) | Number bonds to 10 and 20, counting in 2s/5s/10s, one more and one less, odd/even, `<` `>` `=`, doubles, halves |
| **Plus-Minus Planet** (maths) | Adding and taking away to 10, 20 and 100, missing numbers, tens, two-digit sums, word problems. It unlocks after Number Nebula **and** 12 spelling stars, so spelling can't be skipped. |
| **Sound Swamp** (spelling) | Phonics: sh, ch, th, ng/nk, ai/ee, igh/oa, oo, ar/or, ur/ow/oi/er |
| **Tricky Word Towers** (spelling) | Year 1 common exception words (the, said, was, they, friend, school...) |
| **Vowel Volcano** (spelling) | Magic e (cake, time, home), and different spellings of the same sound: ai/ay, ee/ea, oa/ow, ir/ur/er, ou/ow, ue/ew, air/ear. Opens after Sound Swamp. |
| **Word Builder Base** (spelling) | Word endings (-s, -es, -ing, -ed, -er, -est), un-, joined words like football, days of the week, number words. Opens after Tricky Word Towers. |
| **Puzzle Planet** (maths) | Tens and ones, coins, change, clocks, halves and quarters, shapes, balancing sums, "I'm thinking of a number". Opens at 20 maths and 20 spelling stars. |
| **Times Table Galaxy** (maths) | 2, 5, 10, 3 and 4 times tables, equal groups, sharing, missing numbers. Opens after Plus-Minus Planet and 35 spelling stars. |
| **My School Words** | Words you type in. They become levels of 6 words each. |
| **Tricky Asteroid** | Every word he gets wrong goes here. It leaves the list once it has been spelt right on 3 different days. |
| **Quick Fire** | 60-second rounds (number bonds, add/take away, 2/5/10 and 3/4 times tables, doubles/halves). He tries to beat his best score. |
| **Rocket Workshop** | Bricks build a toy-brick rocket one piece at a time, like an instruction booklet. A finished model goes on his shelf, then the next one starts: Star Rocket → Moon Lander → Mega Rocket → Flying Saucer → Moon Rover → Robo Explorer → Space Shuttle → Space Station → Planet Hopper. Tapping a model on the shelf opens it full screen, where he can blast it off again (or drive, dance, zoom or float it) and watch it build itself. Coins buy brick colours and pilots. |
| **Earning bricks** | 1 for every new star, 1 bonus for the first level each day, 1 for every tricky word mastered, 1 for a new Quick Fire record. Grown-ups can also give 5 as a reward. |
| **Grown-up area** | PIN-locked. Progress, tricky words, school word lists, settings (including "unlock everything"), backup/restore. |

**How the game works:**
- **Difficulty adjusts itself.** 3 right in a row makes questions harder; 2 wrong in a row makes them easier.
- **Spelling games, from easiest to hardest:** spot the right spelling → fill in the missing letters → put the letters in order → listen and spell with tiles → listen and spell on a full keyboard.
- **Words are read aloud in a British voice,** with a sentence for context. Tap 🔊 to hear one again.
- **Wrong spellings are corrected gently.** The app shows his attempt next to the right spelling, with the tricky part in yellow, and he gets another go.

## Run it on your computer

```bash
npm install
npm run dev
```

Open the address it prints. On the same Wi-Fi, the "Network" address also works on the iPad.

## Deploy to Heroku

The repo is ready for Heroku: `Procfile`, a `build` script and an Express server in `server.js`.

```bash
heroku create your-app-name
git push heroku claude/vigilant-ride-4vqlne:main
```

You can also connect the GitHub repo in the Heroku dashboard and deploy the branch from there.

## Put it on the iPad / iPhone

### Option 1: Home Screen web app (quickest)
1. Open the Heroku address in **Safari**.
2. Tap **Share** → **Add to Home Screen**.

It opens full screen with its own icon and works offline once loaded. Updates arrive automatically when you deploy to Heroku.

### Option 2: TestFlight (a real app)
The `ios/` folder is a ready-made Xcode project (Capacitor 8). On your Mac:

1. Install Node 22 or newer.
2. Build the web files and copy them into the iOS project:
   ```bash
   npm install
   npm run ios:sync
   ```
3. Open the project in Xcode:
   ```bash
   npm run ios:open
   ```
4. In Xcode, select **App** → **Signing & Capabilities**. Choose your Team and set the **Bundle Identifier** to one you own (for example `uk.co.yourname.starexplorer`). Put the same ID in `capacitor.config.json` as `appId`.
5. Create the app in App Store Connect with that bundle ID.
6. **Product → Archive → Distribute App → App Store Connect**, then add it to TestFlight.

Run `npm run ios:sync` again before each new TestFlight build. The iOS app has all its files built in, so it works with no internet. It also plays sound when the iPhone's silent switch is on.

## Progress and devices

Progress is saved on the device: the iPad and the iPhone each keep their own. To move progress to another device, go to **Grown-ups → Backup**, copy the code, and paste it into **Backup** on the other device.

## Changing the content

| What | Where |
|---|---|
| Spelling lists | `src/data/words.ts`. Mark the tricky part of a word with brackets: `fr[ie]nd`. |
| Maths levels | `src/game/maths.ts`. Each level is a small question generator with 3 difficulty tiers. |
| Planets and unlock rules | `src/data/planets.ts` |
| Brick models (pieces, build order) | `src/data/models.ts`. Add new models at the end of the list and don't change the number of pieces in existing ones, or saved building progress will shift. |
| Brick colours and pilots | `src/data/shop.ts` |
