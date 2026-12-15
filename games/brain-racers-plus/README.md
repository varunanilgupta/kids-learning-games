# 🏁 Brain Racers Plus

A learning game for ages 4–8. **Pick a game → pick what to learn → play → win a medal!**

**[▶️ Play it now](https://varunanilgupta.github.io/kids-learning-games/games/brain-racers-plus/)** · [Architecture](ARCHITECTURE.md) · [All games](../../README.md)

![Brain Racers Plus home screen](../../docs/screenshots/brain-racers-plus-home.jpg)

## 🎮 Five ways to play
| Game mode | What you do |
|---|---|
| 🏁 **Race** | Steer and jump down a 3-lane track. Every Brain Gate is a puzzle, and first-try answers give the biggest turbo. |
| 🗺️ **Quest Path** | Hop from stone to stone, beat **Robo-Rex the boss** and open the treasure chest. Calm, with no timer. |
| 🎈 **Balloon Pop** | Answers float up on balloons. Pop the right one! |
| 🧠 **Memory Match** | Flip cards to find pairs: word and picture, number and dots, shape and name. |
| ⚡ **Lightning Round** | Answer as many quick questions as you can in 60 seconds. |

## 📚 What it teaches
Math to 20 · counting · phonics and sight words · spelling · colours · shapes · telling time · opposites · words and reading · animals and nature · space · science · kindness and safety · or a Rainbow Mix of everything.

- **Three levels:** 🌱 Starter (ages 4–5), 🚀 Explorer (6–7) and 🔥 Brainiac (7–8).
- **Your own spelling words:** type this week's school words in 🛡️ Parents and they appear in the games.
- **Gentle by design:** a wrong answer gives a clue and another try, never a lost life.
- **Rewards:** medals, PERFECT trophies, 44 stickers, 13 vehicles, pets, paints and upgrades. Everything is earned by playing; there is nothing to buy with real money.

## 🚀 Run it on your computer
You need a modern browser, and Python 3 for the local server.

```bash
python3 serve.py      # then open http://127.0.0.1:8766
```

- **On a Mac:** double-click `Play_Brain_Racers.command`. If macOS blocks it the first time, allow it in System Settings → Privacy & Security.
- **Without a server:** open `index.html` directly. Everything works except the 🎙️ reading check.
- **Why not `python3 -m http.server`?** It queues only 5 connections, so it can drop some of the game's files. `serve.py` queues 128.

## 🕹️ Controls
| Action | Keys or buttons |
|---|---|
| Steer | `←` `→` or `A` `D`, or LEFT / RIGHT |
| Jump | `Space`, `↑` or `W`, or JUMP! |
| Answer | Tap the answer, or `1`–`4` |
| Continue | `Enter` |
| Pause | `Esc` or ⏸️ |

## 🔒 Privacy
- No accounts, ads or analytics. Names, words and progress are saved only in the browser's local storage.
- The game uses the browser's own speech features. Depending on the browser and the chosen voice, **spoken text (which can include the player's name) and microphone audio may be sent to the browser vendor's online service**.
- To limit this, pick a voice marked "on device" in 🛡️ Parents and don't use the optional 🎙️ reading check.

## 🛠️ For developers
Plain HTML, CSS and JavaScript, with no build step and no dependencies. See [ARCHITECTURE.md](ARCHITECTURE.md) for the design and for how to add questions, modes and vehicles.

```bash
tools/validate.sh              # check all the content data (macOS)
tools/selftest.sh fullrace 80  # play a full race in headless Chrome (macOS) and save a screenshot
```

On other systems, open `index.html?debug=1` to run the same content checks in the browser.
