import React from "react";
import PropTypes from "prop-types";
import { Card, CardHeader, CardBody, Typography } from "@material-tailwind/react";

export function SkillsCard({ skillsData }) {
  const {
    spokenLanguages,
    hobbies,
    ...restCategories
  } = skillsData;

  return (
    <section className="w-full max-w-screen-lg mx-auto px-4">
      <Card
        color="white"
        shadow={true}
        className="rounded-xl overflow-hidden hover:shadow-xl transition-shadow duration-300"
      >
        {/* Header with a vibrant gradient */}
        <CardHeader
          floated={false}
          className="bg-gradient-to-r from-blue-500 to-indigo-600 p-6"
        >
          <Typography variant="h6" className="text-white">
            Skills & Interests
          </Typography>
        </CardHeader>

        <CardBody className="p-6">
          {/* Floating keyframes */}
          <style>{`
            @keyframes float {
              0%,100% { transform: translateY(0); }
              50%     { transform: translateY(-6px); }
            }
          `}</style>

          {/* Main categories grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {Object.entries(restCategories).map(([category, items]) => (
              <div key={category}>
                <Typography
                  variant="subtitle1"
                  className="text-blue-gray-800 mb-2 capitalize"
                >
                  {category
                    .replace(/([A-Z])/g, " $1")
                    .replace(/^./, str => str.toUpperCase())}
                </Typography>
                <div className="flex flex-wrap gap-2">
                  {items.map((item, i) => (
                    <span
                      key={i}
                      className="text-xs font-medium bg-gradient-to-r from-green-200 to-green-50 px-3 py-1 rounded-full shadow-sm hover:scale-110 transition-transform"
                      style={{ animation: `float 6s ease-in-out ${i * 0.4}s infinite` }}
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Languages & Hobbies row */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Languages */}
            <div>
              <Typography
                variant="subtitle1"
                className="text-blue-gray-800 mb-2"
              >
                Languages
              </Typography>
              <div className="flex flex-wrap gap-2">
                {spokenLanguages.map(({ name, level }, i) => (
                  <span
                    key={i}
                    className="text-xs font-medium bg-gradient-to-r from-purple-200 to-purple-50 px-3 py-1 rounded-full shadow-sm hover:scale-110 transition-transform"
                    style={{ animation: `float 6s ease-in-out ${i * 0.4}s infinite` }}
                  >
                    {name} ({level})
                  </span>
                ))}
              </div>
            </div>

            {/* Hobbies */}
            <div>
              <Typography
                variant="subtitle1"
                className="text-blue-gray-800 mb-2"
              >
                Hobbies
              </Typography>
              <div className="flex flex-wrap gap-2">
                {hobbies.map((hobby, i) => (
                  <span
                    key={i}
                    className="text-xs font-medium bg-gradient-to-r from-yellow-200 to-yellow-50 px-3 py-1 rounded-full shadow-sm hover:scale-110 transition-transform"
                    style={{ animation: `float 6s ease-in-out ${i * 0.4}s infinite` }}
                  >
                    {hobby}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </CardBody>
      </Card>
    </section>
  );
}

SkillsCard.propTypes = {
  skillsData: PropTypes.shape({
    programmingLanguages: PropTypes.arrayOf(PropTypes.string).isRequired,
    backendAndSystems: PropTypes.arrayOf(PropTypes.string).isRequired,
    frameworksAndLibraries: PropTypes.arrayOf(PropTypes.string).isRequired,
    databases: PropTypes.arrayOf(PropTypes.string).isRequired,
    toolsAndPlatforms: PropTypes.arrayOf(PropTypes.string).isRequired,
    aiMl: PropTypes.arrayOf(PropTypes.string).isRequired,
    monitoringDevOps: PropTypes.arrayOf(PropTypes.string).isRequired,
    spokenLanguages: PropTypes.arrayOf(
      PropTypes.shape({ name: PropTypes.string, level: PropTypes.string })
    ).isRequired,
    hobbies: PropTypes.arrayOf(PropTypes.string).isRequired,
  }).isRequired,
};

export default SkillsCard;