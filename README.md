# Hot Seat Lite 🔥

**A whole-class vocabulary game for ESL and K-12 classrooms.** Players in the hot seat sit with their backs to the screen. Their classmates shout clues to help them guess the vocabulary word. The first player to guess it wins points for their team.

![Hot Seat game screen](screenshot.png)

Hot Seat runs in any web browser. There is nothing to install, no account to create and no internet connection required.

---

## Quick start

1. Download this repository (green **Code** button, then **Download ZIP**) and unzip it.
2. Double-click `index.html` to open the game in your browser. Chrome or Edge is recommended.
3. Press **F11** (Windows) or **Ctrl + Cmd + F** (Mac) to go full screen on your projector or board.
4. Open **Word list and settings**, add your words, and start playing.

---

## How to play

### Setup
1. Split the class into two teams.
2. Place one chair per team in front of the board, facing away from the screen. These are the hot seats.
3. Add your vocabulary words and choose a round length.

### Playing a round
1. One player from each team sits in a hot seat.
2. The teacher presses **Start Countdown**. The word appears for the class to see.
3. Classmates shout clues: meanings, synonyms, opposites, examples or acting it out.
4. The first player in a hot seat to say the word wins the points shown for their team. The teacher presses that team's **+ Points**.
5. Press **Next Word** for a new word. If nobody can guess a word, skip it. It will come back later.
6. When time runs out, the screen flashes red. Press **Hide**, swap in new players, then press **Reset**.

### Clue rules
- Do not say the word or any part of it.
- Do not spell it or say the first letter.
- Players in the hot seat may not turn around.

### Winning
Each word is worth 5, 10 or 20 points, shown under the word. Only one team can score on each word. When every word has been scored, the team with the most points wins. Turn on **Allow words to repeat** to play for as long as you like instead.

---

## Teacher controls

| Button | Key | What it does |
| --- | --- | --- |
| Start / Pause Countdown | `Space` | Starts or pauses the timer. Starting also shows the word. |
| Show / Hide | `H` | Covers or shows the word while players change seats. |
| Next Word | `N`, `Enter` or `→` | Moves to a new word. |
| + Points | `1` or `2` | Gives the current word's points to that team (once per word). |
| Reset | | Restarts the timer and stops the red flash. Scores are kept. |
| Play Again | | Clears the scores and replays the same words. |
| New Game | | Clears the scores and the word list. |
| How to Play | `Esc` to close | Shows the rules on screen for students. |

---

## Adding your words

1. Open **Word list and settings** under the game buttons.
2. Type a word and choose its value: **5**, **10**, **20** or **Random**.
3. Press **Add** or `Enter`.

Your first word replaces the placeholder words (Word 1 to Word 4). You can change a word's points or remove it at any time.

**Other settings:** round length (1 to 5 minutes), random or list order, and whether words can repeat.

Your words and settings are saved in your browser on that computer. They will not appear on another computer or browser.

---

## Lite vs. full version

| | Lite (this repo) | Full version |
| --- | --- | --- |
| Teams | 2 | 2 to 4 |
| Words | Up to 10 | Unlimited |
| Ready-made word packs | No | Yes, for example the Feelings Pack (21 words at 3 levels) |
| Teacher guide (PDF) | Yes, with the download from Payhip | Yes |
| Price | Free | See the store |

**Get the full version and word packs:** [payhip.com/KruSaeed](https://payhip.com/KruSaeed)

---

## Files

| File | Purpose |
| --- | --- |
| `index.html` | The game page |
| `styles.css` | Layout, colors and animations |
| `script.js` | Timer, scoring, word list and keyboard shortcuts |
| `hotseatlogom.png` | Hot Seat logo |
| `screenshot.png` | Screenshot for this README |

Built with plain HTML, CSS and JavaScript. No frameworks or build step. The Bungee and Archivo fonts load from Google Fonts when the computer is online. Offline, the game uses a standard font and still works.

---

## Troubleshooting

- **The game will not open:** make sure the files are unzipped, then right-click `index.html` and choose **Open with** > Chrome or Edge.
- **My words disappeared:** you may be on a different computer or browser, or **New Game** was pressed.
- **The logo is missing:** keep `hotseatlogom.png` in the same folder as `index.html`.

---

## License

© 2026 Kru Saeed. All rights reserved.

You are welcome to use Hot Seat Lite free of charge in your own classroom. Please do not resell it or post modified copies as your own.
