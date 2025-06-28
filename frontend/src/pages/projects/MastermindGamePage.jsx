import React, { useState, useEffect, useRef } from "react";
import { useMediaQuery } from "react-responsive";
import {
  ThemeProvider,
  Card,
  Typography,
  Button,
  Avatar,
} from "@material-tailwind/react";
import "@fontsource/inter";
import "@fontsource/press-start-2p";          /* ⬅ timer digits */
import { ProjectsSidenav } from "@/components/layouts";
import { interactiveProjectsData } from "@/data";

/* —— constants —— */
const SYMBOLS = ["spade", "heart", "diamond", "club", "star", "moon"];
const CODE_LENGTH = 4;
const MAX_GUESSES = 10;
const AVATAR_DEFAULT = 48;
const INDICATOR_DEFAULT = 28;
const GAP_DEFAULT = 8;
const PADDING_DEFAULT = 16;
const FONT_DEFAULT = 16;

/* —— helper —— */
const fmt = (ms) => {
  const min = Math.floor(ms / 60000);
  const sec = Math.floor((ms % 60000) / 1000);
  const hund = Math.floor((ms % 1000) / 10);
  return (
    String(min).padStart(2, "0") +
    ":" +
    String(sec).padStart(2, "0") +
    ":" +
    String(hund).padStart(2, "0")
  );
};
export function MastermindGamePage() {
  /* ——— responsive scaling (unchanged) ——— */
  const isXs = useMediaQuery({ maxWidth: 639 });
  const isSm = useMediaQuery({ minWidth: 640, maxWidth: 767 });
  const isMd = useMediaQuery({ minWidth: 768, maxWidth: 1023 });
  const isLg = useMediaQuery({ minWidth: 1024, maxWidth: 1279 });
  const isXl = useMediaQuery({ minWidth: 1280, maxWidth: 1535 });
  const is2xl = useMediaQuery({ minWidth: 1536 });

  let PERC = 1;
  if (isXs) PERC = 0.9;
  else if (isSm) PERC = 1.3;
  else if (isMd) PERC = 1.5;
  else if (isLg) PERC = 1.4;
  else if (isXl) PERC = 1.3;
  else if (is2xl) PERC = 1.5;

  const AVATAR_SIZE = Math.floor(AVATAR_DEFAULT * PERC);
  const IND_SIZE = Math.floor(INDICATOR_DEFAULT * PERC);
  const GAP = Math.floor(GAP_DEFAULT * PERC);
  const PAD = Math.floor(PADDING_DEFAULT * PERC);
  const FONT = Math.floor(FONT_DEFAULT * PERC);

  /* ——— game state (unchanged) ——— */
  const [secret, setSecret] = useState(generateSecret());
  const [guesses, setGuesses] = useState([]);
  const [current, setCurrent] = useState(Array(CODE_LENGTH).fill("empty"));
  const [timeMs, setTimeMs] = useState(0);
  const startRef = useRef(Date.now());
  const timerRef = useRef(null);
  const [gameOver, setGameOver] = useState(false);
  const [scores, setScores] = useState([]);

  useEffect(() => {
    resetTimer();
    return () => clearInterval(timerRef.current);
  }, [secret]);

  function resetTimer() {
  clearInterval(timerRef.current);
  startRef.current = Date.now();
  setTimeMs(0);
  timerRef.current = setInterval(() => {
    setTimeMs(Date.now() - startRef.current);
  }, 10);                // 10 ms → 100 fps  (enough for hundredths)
}

  function generateSecret() {
    return Array.from({ length: CODE_LENGTH }, () =>
      SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]
    );
  }

  function scoreGuess(guess, secret) {
    let reds = 0,
      partial = 0,
      sc = [...secret];
    guess.forEach((g, i) => g === sc[i] && (reds++, (sc[i] = null)));
    guess.forEach((g, i) => {
      if (g !== secret[i]) {
        const idx = sc.indexOf(g);
        if (idx > -1) {
          partial++;
          sc[idx] = null;
        }
      }
    });
    return { reds, yellows: partial };
  }

  const onSymbol = (s) => {
    if (gameOver) return;
    const i = current.indexOf("empty");
    if (i > -1)
      setCurrent((c) => {
        const a = [...c];
        a[i] = s;
        return a;
      });
  };

  const onRemove = (i) =>
    !gameOver &&
    setCurrent((c) => {
      const a = [...c];
      a[i] = "empty";
      return a;
    });

  const onSubmit = () => {
    if (current.includes("empty")) return;
    const res = scoreGuess(current, secret);
    const all = [...guesses, { pegs: [...current], ...res }];
    setGuesses(all);
    setCurrent(Array(CODE_LENGTH).fill("empty"));
    if (res.reds === CODE_LENGTH) finish(true);
    else if (all.length >= MAX_GUESSES) finish(false);
  };

  const finish = (won) => {
    clearInterval(timerRef.current);
    setGameOver(true);
    setScores((s) =>
  [...s, { time: Math.round(timeMs), won }]
    .sort((a, b) => a.time - b.time)
);
  };

  const onNew = () => {
    setSecret(generateSecret());
    setGuesses([]);
    setCurrent(Array(CODE_LENGTH).fill("empty"));
    setGameOver(false);
  };

  /* ——— UI ——— */
  return (
    <ThemeProvider>
      <div className="flex flex-col md:flex-row min-h-screen bg-gray-50">
        <main className="flex-1 p-2">
          <div className="relative min-h-screen flex flex-col items-center p-0 sm:p-8 overflow-hidden rounded-3xl shadow-xl">
            {/* *** NEW BACKGROUND *** */}
            <div className="absolute inset-0 min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-100" />

            <div className="relative z-10 flex flex-col items-center w-full">
              <div className="grid grid-cols-12 md:grid-cols-12 gap-y-6 gap-x-1 sm:gap-6 max-w-7xl mx-auto 2xl:m-0 2xl:max-w-full">
                {/* ——— SIDENAV (unchanged) ——— */}
                <aside className="order-4 col-span-12 lg:order-1 lg:col-span-3 lg:row-span-4 xl:col-span-4 2xl:col-span-3">
                  <ProjectsSidenav
                    projectsData={interactiveProjectsData}
                    className="p-4 lg:p-1 bg-white shadow-lg rounded-xl md:sticky md:top-0"
                  />
                </aside>

                {/* ——— SCOREBOARD (unchanged) ——— */}
                <aside className="order-3 col-span-12 lg:order-4 lg:col-start-4 lg:col-span-9 lg:row-span-2 xl:order-4 xl:col-start-5 xl:col-span-8 2xl:col-span-3">
                  <Card
                    className="bg-white/70 backdrop-blur-lg rounded-2xl shadow-lg"
                    style={{ padding: GAP }}
                  >
                    <Typography
                      variant="h6"
                      className="text-lg mb-4"
                      style={{ fontSize: FONT }}
                    >
                      Scoreboard
                    </Typography>
                    {scores.length === 0 ? (
                      <Typography
                        className="text-gray-500"
                        style={{ fontSize: FONT * 0.9 }}
                      >
                        No scores yet
                      </Typography>
                    ) : (
                      <ul className="space-y-2">
                        {scores.map((s, i) => (
                          <li
                            key={i}
                            className="flex justify-between items-center"
                            style={{ fontSize: FONT * 0.9 }}
                          >
                            <span>#{i + 1}</span>
                            <span className="font-mono">{fmt(s.time)}</span>
                            <span>{s.won ? "🏆" : "❌"}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </Card>
                </aside>

                {/* ——— GAME BOARD ——— */}
                <section className="order-1 col-span-10 lg:order-2 lg:col-start-4 lg:col-end-11 lg:row-span-2 xl:col-start-5 xl:col-end-11 2xl:col-span-5">
                  <Card
                    className="relative bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl overflow-hidden"
                    style={{ padding: GAP * 1.1 }}
                  >
                    {/* timer  ------------------------ */}
                    

                    {/* New Game button */}
                    <Button
                      className="absolute top-4 right-4 bg-black/80 text-white rounded-full px-6 py-2 shadow-xl hover:shadow-2xl hover:-translate-y-1 transition"
                      style={{ fontSize: FONT * 0.9 }}
                      onClick={onNew}
                    >
                      New Game
                    </Button>

                    <Typography className="mb-3 ml-3 mt-4" style={{ fontSize: FONT }}>
                      <span
                        className="text-gray-700 tracking-widest"
                        style={{
                          fontFamily: "'Press Start 2P', monospace",
                          fontSize: FONT * 0.95,
                        }}
                      >
                        {fmt(timeMs)}
                      </span>
                    </Typography>

                    {/* guesses (unchanged) */}
                    <div className="flex flex-col" style={{ gap: GAP }}>
                      {[...guesses,
                        !gameOver && guesses.length < MAX_GUESSES
                          ? { pegs: current, reds: 0, yellows: 0, isCurrent: true }
                          : null,
                      ]
                        .filter(Boolean)
                        .map(({ pegs, reds, yellows, isCurrent }, row) => (
                          <div
                            key={row}
                            className="flex justify-between items-center"
                          >
                            <div className="flex" style={{ gap: GAP }}>
                              {pegs.map((p, i) => (
                                <Avatar
                                  key={i}
                                  src={`/img/mastermind/${p}.png`}
                                  onClick={() => isCurrent && onRemove(i)}
                                  className="cursor-pointer transition-transform hover:scale-110"
                                  style={{
                                    width: AVATAR_SIZE * 0.8,
                                    height: AVATAR_SIZE * 0.8,
                                    border:
                                      p === "empty"
                                        ? "2px solid #10B981"
                                        : "none",
                                  }}
                                />
                              ))}
                            </div>
                            <div className="flex" style={{ gap: 0 }}>
                              {!isCurrent &&
                                Array(reds)
                                  .fill()
                                  .map((_, k) => (
                                    <Avatar
                                      key={`r${k}`}
                                      src="/img/mastermind/red.png"
                                      style={{
                                        width: IND_SIZE,
                                        height: IND_SIZE,
                                      }}
                                    />
                                  ))}
                              {!isCurrent &&
                                Array(yellows)
                                  .fill()
                                  .map((_, k) => (
                                    <Avatar
                                      key={`y${k}`}
                                      src="/img/mastermind/yellow.png"
                                      style={{
                                        width: IND_SIZE,
                                        height: IND_SIZE,
                                      }}
                                    />
                                  ))}
                              {isCurrent && (
                                <Button
                                  size="sm"
                                  style={{ fontSize: FONT * 0.9 }}
                                  className="bg-gray-600/80 text-white px-6 py-2 rounded-lg shadow-lg hover:bg-gray-700 transition"
                                  onClick={onSubmit}
                                  disabled={current.includes("empty")}
                                >
                                  Submit
                                </Button>
                              )}
                            </div>
                          </div>
                        ))}
                    </div>
                  </Card>
                </section>

                {/* ——— PALETTE (unchanged) ——— */}
                <aside className="order-2 col-span-2 col-start-11 lg:order-3 lg:col-start-11 lg:col-span-2 lg:row-span-2 xl:col-start-11 xl:col-span-2 2xl:col-span-1">
                  <div className="flex flex-col items-center space-y-4">
                    {SYMBOLS.map((s) => (
                      <button
                        key={s}
                        onClick={() => onSymbol(s)}
                        className="p-0 bg-transparent border-0 transition-transform hover:scale-125"
                      >
                        <Avatar
                          src={`/img/mastermind/${s}.png`}
                          style={{
                            width: AVATAR_SIZE * 1.2,
                            height: AVATAR_SIZE * 1.2,
                          }}
                        />
                      </button>
                    ))}
                  </div>
                </aside>
              </div>
            </div>
          </div>
        </main>
      </div>
    </ThemeProvider>
  );
}

export default MastermindGamePage;
