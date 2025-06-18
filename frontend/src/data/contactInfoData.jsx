import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faGithub, faLinkedin, faInstagram } from "@fortawesome/free-brands-svg-icons";

export const contactInfoData = {
  title: "About Me",
  description: "Backend-oriented software engineer with experience in software development, data engineering, and system design. Passionate about building reliable systems and exploring how things work, I approach problems from multiple angles and enjoy the creative thinking that programming demands.",
  details: [
    {
      "Date of birth": "May 26, 1998",
      email: "paripovic.aleks@gmail.com",
      "Mobile phone": "+381 66 491 668",
      Address: "Milana Rakića 4, Belgrade, Serbia",
      social: (
        <div className="flex items-center gap-4 text-gray-600">
          <a href="https://facebook.com" aria-label="Facebook">
            <FontAwesomeIcon icon={faGithub} className="h-6 w-6 hover:text-blue-700 transition" />
          </a>
          <a href="https://twitter.com" aria-label="Twitter">
            <FontAwesomeIcon icon={faLinkedin} className="h-6 w-6 hover:text-blue-400 transition" />
          </a>
          <a href="https://instagram.com" aria-label="Instagram">
            <FontAwesomeIcon icon={faInstagram} className="h-6 w-6 hover:text-purple-500 transition" />
          </a>
        </div>
      ),
    },
  ],
};

export default contactInfoData;
