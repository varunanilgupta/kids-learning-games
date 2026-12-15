# 🎮 Kids' Learning Games

Free browser games that help young children practise math, reading, spelling and more. No ads, no accounts and nothing to install.

### **[▶️ Play now](https://varunanilgupta.github.io/kids-learning-games/)**

![Brain Racers Plus home screen](docs/screenshots/brain-racers-plus-home.jpg)

## Games
| Game | Ages | What it is |
|---|---|---|
| 🏁 **[Brain Racers Plus](games/brain-racers-plus/)** | 4–8 | Race, quest, balloon, memory and lightning games covering 14 topics, with a garage full of vehicles to unlock |

| Race | Quest Path | Phone |
|---|---|---|
| ![Racing down the track](docs/screenshots/brain-racers-plus-race.jpg) | ![Quest map](docs/screenshots/brain-racers-plus-quest.jpg) | ![Home screen on a phone](docs/screenshots/brain-racers-plus-phone.jpg) |

## Run it locally
```bash
git clone https://github.com/varunanilgupta/kids-learning-games.git
cd kids-learning-games/games/brain-racers-plus
python3 serve.py      # then open http://127.0.0.1:8766
```

There is no build step. Every game is plain HTML, CSS and JavaScript.

## Principles
- **Kind:** mistakes lead to a clue and another try.
- **Light:** no frameworks, no dependencies, and graphics drawn in code.
- **Private:** no tracking, and progress stays in the browser. Voice features rely on the browser's speech service; see each game's privacy notes.

## Repository layout
```
index.html     landing page that lists the games
games/         one self-contained folder per game
docs/          screenshots
```

Ideas, fixes and new games are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence
[MIT](LICENSE) © 2026 Varun Gupta
