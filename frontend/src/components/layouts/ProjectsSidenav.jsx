// components/ProjectsSidenav.jsx
import React from "react";
import PropTypes from "prop-types";
import { NavLink } from "react-router-dom";
import { Typography } from "@material-tailwind/react";

export function ProjectsSidenav({ projectsData }) {
  return (
    <aside className="w-full md:w-80 p-4 bg-white shadow-lg rounded-r-xl md:sticky md:top-0">
      <Typography variant="h6" className="text-center mb-6">
        Try my Mini Projects
      </Typography>
      <div className="flex flex-col gap-6">
        {projectsData.map(({ slug, image, name, description }) => (
          <NavLink
            key={slug}
            to={`/projects/${slug}`}
            className="flex flex-col items-start bg-gray-50 rounded-xl shadow-sm hover:shadow-md transition-transform transform hover:-translate-y-1 p-4"
          >
            <Typography
              variant="h6"
              className="mb-2 text-blue-gray-800 hover:text-blue-600"
            >
              {name}
            </Typography>
            <img
              src={image}
              alt={name}
              className="w-full h-36 object-cover rounded mb-2"
            />
            <Typography
              variant="small"
              className="text-gray-600 line-clamp-3"
            >
              {description}
            </Typography>
          </NavLink>
        ))}
      </div>
    </aside>
  );
}

ProjectsSidenav.propTypes = {
  projectsData: PropTypes.arrayOf(
    PropTypes.shape({
      slug: PropTypes.string.isRequired,
      image: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
      description: PropTypes.string,
    })
  ).isRequired,
};

export default ProjectsSidenav;
