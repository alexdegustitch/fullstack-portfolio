import React from "react";
import { Card, CardBody, Typography } from "@material-tailwind/react";

const tasks = [
  {
    title: "Pathfinding & Sorting (C++)",
    description: "Visual demos of core algorithms implemented in C++ via backend.",
  },
  {
    title: "Tic Tac Toe (Java + Minimax)",
    description: "Challenge an AI player in a Java-powered Tic Tac Toe game.",
  },
  {
    title: "FlightRadar24 API Cleaner",
    description: "See how I clean and simplify real-world APIs using Python.",
  },
  {
    title: "Puzzle Game: Fun Facts",
    description: "Solve puzzles to discover quirky and personal trivia.",
  },
];

export function TasksPage() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
      {tasks.map((task, index) => (
        <Card key={index} className="shadow-lg">
          <CardBody>
            <Typography variant="h5" color="blue-gray" className="mb-2">
              {task.title}
            </Typography>
            <Typography>{task.description}</Typography>
          </CardBody>
        </Card>
      ))}
    </div>
  );
}

export default TasksPage;