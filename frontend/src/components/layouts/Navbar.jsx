import React from "react";
import { Link } from "react-router-dom";
import { Navbar as MTNavbar, Typography } from "@material-tailwind/react";

export function Navbar() {
  return (
    <MTNavbar className="p-4 shadow-md">
      <div className="flex justify-between items-center">
        <Typography variant="h5" color="blue-gray">
          My Showcase
        </Typography>
        <div className="flex gap-4">
          <Link to="/">About Me</Link>
          <Link to="/profile">Profile</Link>
          <Link to="/tasks">Tasks</Link>
        </div>
      </div>
    </MTNavbar>
  );
}
export default Navbar;