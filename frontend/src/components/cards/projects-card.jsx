import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Card, CardBody, Typography } from '@material-tailwind/react';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';

export function ProjectsCard({ projectsData }) {
  const total = projectsData.length;
  const [current, setCurrent] = useState(0);
  const [itemsToShow, setItemsToShow] = useState(4);

  useEffect(() => {
    function updateItems() {
      const w = window.innerWidth;
      if (w >= 1280) setItemsToShow(4);
      else if (w >= 768) setItemsToShow(2);
      else setItemsToShow(1);
    }
    updateItems();
    window.addEventListener('resize', updateItems);
    return () => window.removeEventListener('resize', updateItems);
  }, []);

  const prev = () => setCurrent(c => (c - 1 + total) % total);
  const next = () => setCurrent(c => (c + 1) % total);

  const visible = Array.from({ length: itemsToShow }, (_, i) =>
    projectsData[(current + i) % total]
  );

  return (
    <div className="w-full container mx-auto mb-8">
      {/* Carousel Container with fixed height to keep arrows static */}
      <div className="relative h-64">

        {/* Left Arrow */}
        <button
          onClick={prev}
          className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-white p-2 rounded-full shadow hover:bg-gray-100 z-20"
        >
          <ChevronLeftIcon className="h-6 w-6 text-indigo-600" />
        </button>

        {/* Carousel Strip */}
        <div className="flex items-start justify-center overflow-hidden h-full px-2 gap-4 py-4">
          {visible.map(({ id, title, technologies, image, url }) => (
            <a
              key={id}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="block flex-shrink-0 w-60 rounded-xl overflow-hidden transform transition-transform hover:scale-105"
            >
              <Card color="white" shadow={true} className="overflow-hidden">
                <div className="h-36">
                  <img src={image} alt={title} className="w-full h-full object-cover" />
                </div>
                <CardBody className="p-3">
                  <Typography variant="h6" className="text-gray-800">
                    {title}
                  </Typography>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {technologies.map((t, i) => (
                      <span
                        key={i}
                        className="text-[10px] font-semibold bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </CardBody>
              </Card>
            </a>
          ))}
        </div>

        {/* Right Arrow */}
        <button
          onClick={next}
          className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-white p-2 rounded-full shadow hover:bg-gray-100 z-20"
        >
          <ChevronRightIcon className="h-6 w-6 text-indigo-600" />
        </button>
      </div>
    </div>
  );
}

ProjectsCard.propTypes = {
  projectsData: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      title: PropTypes.string.isRequired,
      technologies: PropTypes.arrayOf(PropTypes.string).isRequired,
      image: PropTypes.string.isRequired,
      url: PropTypes.string.isRequired,
    })
  ).isRequired,
};

export default ProjectsCard;
