// src/pages/ProjectsList.jsx
import React from 'react';
import { NavLink } from 'react-router-dom';

const projects = [
  { title: 'Dots and Boxes Game', slug: 'dots-and-boxes-game' },
  { title: 'Chat App – Local Network', slug: 'chat-app-local-network' },
  { title: 'Animal Kingdom Microservice', slug: 'animal-kingdom-microservice' },
  { title: 'Android Honey Sales', slug: 'android-honey-sales' },
  { title: 'OpenPGP Certificate Manager', slug: 'openpgp-certificate-manager' },
];

export  function ProjectsList() {
  return (
    <aside className="p-4 space-y-2">
      <h2 className="text-xl font-semibold">Projects</h2>
      {projects.map(({ title, slug }) => (
        <NavLink
          key={slug}
          to={`/projects/${slug}`}
          className={({ isActive }) =>
            `block px-3 py-2 rounded ${
              isActive ? 'bg-indigo-100 text-indigo-700' : 'hover:bg-gray-100'
            }`
          }
        >
          {title}
        </NavLink>
      ))}
    </aside>
  );
}

export default ProjectsList;