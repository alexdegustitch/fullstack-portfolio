import React from 'react';
import { Link } from 'react-router-dom';
import { IconButton, Collapse } from '@material-tailwind/react';
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline';

export function Navbar() {
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    const handleResize = () => window.innerWidth >= 960 && setOpen(false);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const links = [
    { label: 'About', to: '/' },
    { label: 'Profile', to: '/profile' },
    { label: 'Tasks', to: '/tasks' },
  ];

  // Desktop link list
  const desktopLinks = (
    <div className="hidden lg:flex space-x-8">
      {links.map(({ label, to }) => (
        <Link
          key={to}
          to={to}
          className="text-gray-800 font-medium hover:text-blue-600 transition"
        >
          {label}
        </Link>
      ))}
    </div>
  );

  // Mobile menu panel
  const mobileMenu = (
    <div className="lg:hidden">
      <Collapse
        open={open}
        className="bg-white shadow-lg rounded-lg z-50"
      >
        {links.map(({ label, to }) => (
          <Link
            key={to}
            to={to}
            className="block text-gray-800 font-medium hover:text-blue-600 transition px-4 py-2"
            onClick={() => setOpen(false)}
          >
            {label}
          </Link>
        ))}
      </Collapse>
    </div>
  );

  return (
    <nav className="fixed top-0 left-0 w-full bg-white/90 backdrop-blur-md shadow-md z-50">
      <div className="flex items-center justify-end px-6 py-3">
        {desktopLinks}
        <IconButton
          variant="text"
          size="sm"
          className="text-gray-800 lg:hidden ml-4"
          ripple={false}
          onClick={() => setOpen(!open)}
        >
          {open ? (
            <XMarkIcon className="h-6 w-6" />
          ) : (
            <Bars3Icon className="h-6 w-6" />
          )}
        </IconButton>
      </div>
      {mobileMenu}
    </nav>
  );
}

export default Navbar;