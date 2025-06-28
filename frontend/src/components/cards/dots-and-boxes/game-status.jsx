import React from 'react';
import { Card, CardBody, Chip, Typography } from '@material-tailwind/react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUser, faDesktop } from '@fortawesome/free-solid-svg-icons';

export function GameStatus({ currentPlayer, playerPoints, computerPoints }) {
  const isUserTurn = currentPlayer === 'B';

  return (
    <Card className="max-w-md mx-auto bg-white/70 backdrop-blur-sm p-1 rounded-3xl shadow-2xl">
      <CardBody className="p-4">
        <div className="flex items-center justify-between">
          {/* Turn Chip */}
          <Chip
            variant="gradient"
            color={isUserTurn ? 'red' : 'blue'}
            size="lg"
            icon={
              <FontAwesomeIcon
                icon={isUserTurn ? faUser : faDesktop}
                className="text-2xl animate-pulse"
              />
            }
            value={isUserTurn ? 'Your Turn' : "Computer's Turn"}
            className="font-semibold text-lg"
          />

          {/* Scores */}
          <div className="flex space-x-3">
            <Chip
              variant="ghost"
              color="red"
              size="lg"
              icon={<FontAwesomeIcon icon={faUser} />}
              value={playerPoints}
              className="font-mono text-xl"
            />
            <Chip
              variant="ghost"
              color="blue"
              size="lg"
              icon={<FontAwesomeIcon icon={faDesktop} />}
              value={computerPoints}
              className="font-mono text-xl"
            />
          </div>
        </div>
      </CardBody>
    </Card>
  );
}

export default GameStatus;