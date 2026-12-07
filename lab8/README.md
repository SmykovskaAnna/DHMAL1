# Lab 8 — The Sphinx's Riddles

The game has three riddles and a picture of the sphinx as a hint. Each riddle has a 30-second timer. A correct answer unlocks the next riddle. A wrong answer or a timeout ends the game.

## Run

```sh
npm ci
npx expo start --go
```

## Custom hooks

- `useAnswer` checks the answer after trimming spaces and converting it to lowercase.
- `usePuzzleLayout` places the picture above the riddle in portrait and to its right in landscape.
- `usePuzzleTimer` starts a new countdown for each riddle.
- `useAnswerAnimation` uses Reanimated for correct answers, wrong answers, and game over.