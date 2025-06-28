import React, { useState, useEffect } from 'react';
import { Button, Typography } from '@material-tailwind/react';
import { useMediaQuery } from 'react-responsive';
import { runDotsBoxesGame } from '@/api/dotsBoxesApi';
import "@fontsource/press-start-2p";
import { ProjectsSidenav } from "@/components/layouts";
import { interactiveProjectsData } from "@/data";
// Board dimensions
const M = 5;
const N = 5;
const CELL_SIZE_DEFAULT = 70;
const DOT_SIZE_DEFAULT = 6;
const EDGE_THICKNESS_DEFAULT = 8;
const RADIUS         = 4; // fixed corner radius
const levelMap = { easy: 0, medium: 1, hard: 2 };

export function DotsAndBoxesGamePage() {
  // Tailwind‐style breakpoints
  const isXs  = useMediaQuery({ maxWidth:  639 });
  const isSm  = useMediaQuery({ minWidth:  640, maxWidth:  767 });
  const isMd  = useMediaQuery({ minWidth:  768, maxWidth: 1023 });
  const isLg  = useMediaQuery({ minWidth: 1024, maxWidth: 1279 });
  const isXl  = useMediaQuery({ minWidth: 1280, maxWidth: 1535 });
  const is2xl = useMediaQuery({ minWidth: 1536 });

  let PERC = 1.0;
  if (isXs)       PERC = 0.85;  // 75% scale on small phones
  else if (isSm)  PERC = 0.95;  // 85% on small tablets / large phones
  else if (isMd)  PERC = 1;   // 100% on tablets / small desktops
  else if (isLg)  PERC = 1;   // 120% on desktops and up
  else if (isXl)  PERC = 1;
  else if (is2xl) PERC = 1.2;

  // 4. Multiply by your single PERC factor
  let CELL_SIZE      = Math.floor(CELL_SIZE_DEFAULT      * PERC);
  let DOT_SIZE       = Math.floor(DOT_SIZE_DEFAULT       * PERC);
  let EDGE_THICKNESS = Math.floor(EDGE_THICKNESS_DEFAULT * PERC);

  // 5. (Optional) enforce minimums so nothing gets too tiny:
  const MIN_CELL = 30, MIN_DOT = 4, MIN_EDGE = 2;
  CELL_SIZE = Math.max(CELL_SIZE,      MIN_CELL);
  DOT_SIZE   = Math.max(DOT_SIZE,       MIN_DOT);
  EDGE_THICKNESS  = Math.max(EDGE_THICKNESS, MIN_EDGE);

  // Game state
  const [difficulty, setDifficulty] = useState('hard');
  const [horizontalLines, setHorizontalLines] = useState(() => Array((M + 1) * N).fill('E'));
  const [verticalLines, setVerticalLines] = useState(() => Array(M * (N + 1)).fill('E'));
  const [squares, setSquares] = useState(() => Array(M * N).fill('E'));
  const [currentPlayer, setCurrentPlayer] = useState('B'); // 'B' = you, 'R' = computer
  const [playerPoints, setPlayerPoints] = useState(0);
  const [computerPoints, setComputerPoints] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  // Colors & gradients
  const activeLeft = 'rgba(59,130,246,0.4)';
  const inactiveLeft = 'rgba(59,130,246,0.1)';
  const activeRight = 'rgba(239,68,68,0.4)';
  const inactiveRight = 'rgba(239,68,68,0.1)';
  const winGradientBlue = 'linear-gradient(to bottom right, #bfdbfe, #3b82f6)';
  const winGradientRed = 'linear-gradient(to bottom right, #fecaca, #ef4444)';
  const drawGradient = 'linear-gradient(to bottom right, #e5e7eb, #9ca3af)';

  // Helper backgrounds
  const twoToneBackground = `linear-gradient(
    to right,
    ${currentPlayer === 'B' ? activeLeft : inactiveLeft} 50%,
    ${currentPlayer === 'R' ? activeRight : inactiveRight} 50%
  )`;
  const winnerGradient =
    playerPoints > computerPoints ? winGradientBlue :
      computerPoints > playerPoints ? winGradientRed :
        drawGradient;

  // AI turn handler
  const runAITurn = async (state) => {
    setIsLoading(true);
    await new Promise(res => setTimeout(res, 400));
    try {
      const payload = {
        m: M, n: N,
        level: levelMap[difficulty],
        horizontalLines: state.horizontalLines,
        verticalLines: state.verticalLines,
        lineIdx: -1,
        lineDir: 'U',
        currentPlayer: state.currentPlayer,
        computerPoints: state.computerPoints,
        playerPoints: state.playerPoints,
        squares: state.squares,
      };
      const result = await runDotsBoxesGame(payload);

      setHorizontalLines(result.horizontalLines);
      setVerticalLines(result.verticalLines);
      setSquares(result.squares);
      setCurrentPlayer(result.currentPlayer);
      setPlayerPoints(result.playerPoints);
      setComputerPoints(result.computerPoints);
      setGameOver(result.gameOver);

      if (result.currentPlayer === 'R' && !result.gameOver) {
        runAITurn({ ...result });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // Trigger AI turn when appropriate
  useEffect(() => {
    if (currentPlayer === 'R' && !gameOver) {
      runAITurn({ horizontalLines, verticalLines, squares, currentPlayer, playerPoints, computerPoints });
    }
  }, [currentPlayer, gameOver]);

  // Player move
  const handleEdgeClick = async (type, idx) => {
    if (currentPlayer !== 'B' || isLoading || gameOver) return;
    setIsLoading(true);
    try {
      const payload = {
        m: M, n: N,
        level: levelMap[difficulty],
        horizontalLines,
        verticalLines,
        lineIdx: idx,
        lineDir: type === 'h' ? 'H' : 'V',
        currentPlayer,
        computerPoints,
        playerPoints,
        squares,
      };
      const result = await runDotsBoxesGame(payload);

      setHorizontalLines(result.horizontalLines);
      setVerticalLines(result.verticalLines);
      setSquares(result.squares);
      setCurrentPlayer(result.currentPlayer);
      setPlayerPoints(result.playerPoints);
      setComputerPoints(result.computerPoints);
      setGameOver(result.gameOver);
    } catch (err) {
      console.error(err);
      alert('Communication error, please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Reset game
  const resetGame = () => {
    setHorizontalLines(Array((M + 1) * N).fill('E'));
    setVerticalLines(Array(M * (N + 1)).fill('E'));
    setSquares(Array(M * N).fill('E'));
    setCurrentPlayer('B');
    setPlayerPoints(0);
    setComputerPoints(0);
    setGameOver(false);
    setIsLoading(false);
  };

  // Change difficulty
  const changeDifficulty = (level) => {
    if (level === difficulty) return;
    setDifficulty(level);
    resetGame();
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-50">
      

      {/* Main Content */}
      <main className="flex-1 p-2">
        <div className="relative min-h-screen flex flex-col items-center p-8 overflow-hidden rounded-3xl shadow-xl">
          {/* Two-tone base */}
          <div
            className="absolute inset-0"
            style={{ background: twoToneBackground }}
          />

          {/* Winner overlay */}
          <div
            className="absolute inset-0"
            style={{
              background: winnerGradient,
              opacity: gameOver ? 1 : 0,
              transition: 'opacity 5s ease-in-out',
            }}
          />

          {/* Content */}
          <div className="relative z-10 flex flex-col items-center w-full">
            {/* Title */}
            <Typography
              variant="h1"
              className="text-5xl font-extrabold mb-4 bg-clip-text text-transparent
                     bg-gradient-to-r from-blue-500 to-purple-600 animate-pulse"
            >
              Dots & Boxes
            </Typography>

            {/* Difficulty Controls */}
            <div className="mb-6 flex space-x-4">
              {['easy', 'medium', 'hard'].map(level => {
                const isActive = difficulty === level;
                return (
                  <Button
                    key={level}
                    size="md"
                    variant={isActive ? 'filled' : 'outlined'}
                    onClick={() => changeDifficulty(level)}
                    className={
                      `transition-transform duration-200 ` +
                      (isActive
                        ? 'bg-gradient-to-r from-blue-600 to-blue-400 text-white scale-110'
                        : 'hover:scale-105')
                    }
                  >
                    {level.charAt(0).toUpperCase() + level.slice(1)}
                  </Button>
                );
              })}
            </div>

            {/* Reset Button */}
            <Button
              size="md"
              variant="filled"
              color="red"
              className="text-black focus:text-black mb-6"
              onClick={resetGame}
            >
              Reset Game
            </Button>

            {/* Scoreboard */}
            <div className="flex w-full max-w-md mb-6">
              {/* Player */}
              <div
                className={`flex-1 flex flex-col items-center p-4 rounded-lg transition-all duration-500
                          ${!gameOver && currentPlayer === 'B' ? 'ring-4 ring-blue-300 animate-pulse' : ''}
                          ${gameOver && playerPoints > computerPoints ? 'ring-8 ring-blue-500' : ''}
                          ${gameOver && playerPoints <= computerPoints ? 'opacity-60' : ''}`}
              >
                <span style={{ fontFamily: '"Press Start 2P", monospace' }} className="text-5xl">
                  {playerPoints.toString().padStart(2, '0')}
                </span>
                <span className="mt-1 text-sm uppercase">You</span>
              </div>

              {/* Computer */}
              <div
                className={`flex-1 flex flex-col items-center p-4 rounded-lg transition-all duration-500
                          ${!gameOver && currentPlayer === 'R' ? 'ring-4 ring-red-300 animate-pulse' : ''}
                          ${gameOver && computerPoints > playerPoints ? 'ring-8 ring-red-500' : ''}
                          ${gameOver && computerPoints <= playerPoints ? 'opacity-60' : ''}`}
              >
                <span style={{ fontFamily: '"Press Start 2P", monospace' }} className="text-5xl">
                  {computerPoints.toString().padStart(2, '0')}
                </span>
                <span className="mt-1 text-sm uppercase">Computer</span>
              </div>
            </div>

            {/* Game Board */}
            <div
              className="relative bg-white shadow-2xl rounded-xl"
              style={{
                width: N * (CELL_SIZE + DOT_SIZE) + DOT_SIZE,
                height: M * (CELL_SIZE + DOT_SIZE) + DOT_SIZE,
              }}
            >
              {/* Dots */}
              {[...Array(M + 1)].flatMap((_, i) =>
                [...Array(N + 1)].map((_, j) => (
                  <div
                    key={`dot-${i}-${j}`}
                    className="absolute bg-gray-800"
                    style={{
                      width: DOT_SIZE,
                      height: DOT_SIZE,
                      borderRadius: '50%',
                      left: j * (CELL_SIZE + DOT_SIZE),
                      top: i * (CELL_SIZE + DOT_SIZE),
                      zIndex: 30,
                      animation: 'pulse 3s ease-in-out infinite',
                    }}
                  />
                ))
              )}

              {/* Horizontal Lines */}
              {horizontalLines.map((val, idx) => {
                const i = Math.floor(idx / N);
                const j = idx % N;
                return (
                  <div
                    key={`h-${idx}`}
                    onClick={() => handleEdgeClick('h', idx)}
                    className={`absolute cursor-pointer transition-all duration-200 ${(isLoading || currentPlayer === 'R' || gameOver) ? 'opacity-50 pointer-events-none' : 'hover:scale-105 hover:shadow-lg'}`}
                    style={{
                      zIndex: 20,
                      width: CELL_SIZE,
                      height: EDGE_THICKNESS,
                      backgroundColor: val === 'F' ? '#9ca3af' : '#d1d5db',
                      left: j * (CELL_SIZE + DOT_SIZE) + DOT_SIZE,
                      top: i * (CELL_SIZE + DOT_SIZE) + DOT_SIZE / 2 - EDGE_THICKNESS / 2,
                      borderRadius: 4,
                      boxShadow: val === 'F'
                        ? '0 2px 5px rgba(156,163,175,0.5)'
                        : '0 2px 5px rgba(0,0,0,0.1)',
                    }}
                  />
                );
              })}

              {/* Vertical Lines */}
              {verticalLines.map((val, idx) => {
                const i = Math.floor(idx / (N + 1));
                const j = idx % (N + 1);
                return (
                  <div
                    key={`v-${idx}`}
                    onClick={() => handleEdgeClick('v', idx)}
                    className={`absolute cursor-pointer transition-all duration-200 ${(isLoading || currentPlayer === 'R' || gameOver) ? 'opacity-50 pointer-events-none' : 'hover:scale-105 hover:shadow-lg'}`}
                    style={{
                      zIndex: 20,
                      width: EDGE_THICKNESS,
                      height: CELL_SIZE,
                      backgroundColor: val === 'F' ? '#9ca3af' : '#d1d5db',
                      left: j * (CELL_SIZE + DOT_SIZE) + DOT_SIZE / 2 - EDGE_THICKNESS / 2,
                      top: i * (CELL_SIZE + DOT_SIZE) + DOT_SIZE,
                      borderRadius: 4,
                      boxShadow: val === 'F'
                        ? '0 2px 5px rgba(156,163,175,0.5)'
                        : '0 2px 5px rgba(0,0,0,0.1)',
                    }}
                  />
                );
              })}

              {/* Boxes */}
              {squares.map((val, idx) => {
                if (val === 'E') return null;
                const i = Math.floor(idx / N);
                const j = idx % N;
                const isPlayer = val === 'B';
                return (
                  <div
                    key={`box-${idx}`}
                    style={{
                      position: 'absolute',
                      zIndex: 10,
                      left: j * (CELL_SIZE + DOT_SIZE) + DOT_SIZE,
                      top: i * (CELL_SIZE + DOT_SIZE) + DOT_SIZE,
                      width: CELL_SIZE,
                      height: CELL_SIZE,
                      backgroundImage: isPlayer
                        ? 'linear-gradient(135deg, rgba(59,130,246,0.8) 0%, rgba(59,130,246,0.3) 100%)'
                        : 'linear-gradient(135deg, rgba(239,68,68,0.8) 0%, rgba(239,68,68,0.3) 100%)',
                      borderRadius: 8,
                      boxShadow: isPlayer
                        ? 'inset 0 0 10px rgba(59,130,246,0.6)'
                        : 'inset 0 0 10px rgba(239,68,68,0.6)',
                      transition: 'background-image 0.5s ease-in-out',
                    }}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </main>
      {/* Sidebar */}
     <ProjectsSidenav projectsData={interactiveProjectsData} className= {"w-full md:w-80  p-4 bg-white shadow-lg rounded-xl md:sticky md:top-0 mr-2 ml-2"} />
    </div>
  );
}

export default DotsAndBoxesGamePage;
