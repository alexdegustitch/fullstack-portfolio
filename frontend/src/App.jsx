import React from "react";
import { Routes, Route } from "react-router-dom";
import {HomePage, Profile, TasksPage} from "@/pages";
import {Navbar, Footer} from "@/components/layouts";
import {DotsAndBoxesGamePage} from "@/pages/projects/DotsAndBoxesGamePage";

export default function App() {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <Navbar />

      {/* this main will grow to fill space between nav & footer */}
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/tasks" element={<TasksPage />} />
          <Route path="/projects/dots-and-boxes-game" element={<DotsAndBoxesGamePage />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}
