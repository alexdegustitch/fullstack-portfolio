// src/pages/projects/MiniDatabasePage.jsx
import React from 'react';
import {interactiveProjectsData} from "@/data/interactiveProjectsData";
export function DotsAndBoxesGamePage() {
  const project = interactiveProjectsData.find(p => p.id === 'dots-and-boxes-game');

  return (
    <main className="max-w-3xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-4">{project.name}</h1>
      <img src={project.image} alt={project.name} className="w-full rounded-lg mb-6" />

      
    </main>
  );
}

export default DotsAndBoxesGamePage;