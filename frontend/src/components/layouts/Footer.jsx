import { Typography } from "@material-tailwind/react";
import {
  UserCircleIcon,
  LightBulbIcon,
  ChatBubbleLeftRightIcon,
} from "@heroicons/react/24/solid";

export function Footer({ routes = [
    {
      name: "LinkedIn",
      path: "https://www.linkedin.com/in/aleksandarparipovic",
      icon: <UserCircleIcon className="h-6 w-6" />,
    },
    {
      name: "GitHub",
      path: "https://github.com/alexdegustitch",
      icon: <LightBulbIcon className="h-6 w-6" />,
    },
    {
      name: "Instagram",
      path: "https://www.instagram.com/aleksandarparipovicc/",
      icon: <ChatBubbleLeftRightIcon className="h-6 w-6" />,
    },
  ], }) {
  const year = new Date().getFullYear();

  return (
    <footer className="w-full border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
      <div className="w-full py-6 bg-inherit">
        <div className="w-full max-w-screen-xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
          <Typography variant="small" className="text-gray-600 dark:text-gray-400">
            &copy; {year} Aleksandar Paripović. All rights reserved.
          </Typography>
          <ul className="flex items-center space-x-6">
            {routes.map(({ name, path, icon }) => (
              <li key={name}>
                <a
                  href={path}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative group flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors"
                  aria-label={name}
                >
                  {icon}
                  <span className="opacity-0 group-hover:opacity-100 absolute -top-6 left-1/2 transform -translate-x-1/2 px-2 py-1 text-xs rounded bg-gray-800 text-white">
                    {name}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}

export default Footer;