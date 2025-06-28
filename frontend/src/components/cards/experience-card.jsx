// components/ExperienceCard.jsx
import PropTypes from "prop-types";
import {
  Card,
  CardHeader,
  CardBody,
  Typography,
} from "@material-tailwind/react";

export function ExperienceCard({ experienceData }) {
  return (
    <section className="w-full max-w-screen-lg mx-auto px-4">
      {/* Section Wrapper */}
      <Card
        color="white"
        shadow={true}
        className="rounded-xl overflow-hidden hover:shadow-xl transition-shadow duration-300"
      >
        {/* Section Header */}
        <CardHeader
          floated={false}
          className="bg-gradient-to-r from-blue-500 to-teal-400 p-6"
        >
          <Typography variant="h6" className="text-white">
            Experience
          </Typography>
        </CardHeader>

        {/* Cards List with hover-to-reveal bullets */}
        <CardBody className="p-6 space-y-6">
          <div className="grid grid-cols-1 gap-1">
            {experienceData.map(({ role, company, period, bullets }, idx) => (
              <Card
                key={idx}
                color="white"
                shadow={false}
                className="group rounded-xl overflow-hidden hover:shadow-lg transition-shadow duration-300"
              >
                {/* Title area always visible */}
                <CardHeader className="bg-blue-gray-50 p-4"  floated={false}>
                  <div className="flex flex-col">
                    <Typography variant="h6" className="text-blue-gray-800">
                      {role}
                    </Typography>
                    <Typography variant="small" className="text-gray-500 mt-1">
                      {company} • {period}
                    </Typography>
                  </div>
                </CardHeader>

                {/* Bullets hidden by default, shown on hover */}
                <CardBody
                  className="p-4 max-h-0 opacity-0 overflow-hidden
                              group-hover:max-h-96 group-hover:opacity-100
                              transition-[max-height,opacity] duration-300"
                >
                  <ul className="list-disc list-inside space-y-2">
                    {bullets.map((bullet, i) => (
                      <li key={i}>
                        <Typography className="text-sm text-gray-600">
                          {bullet}
                        </Typography>
                      </li>
                    ))}
                  </ul>
                </CardBody>
              </Card>
            ))}
          </div>
        </CardBody>
      </Card>
    </section>
  );
}

ExperienceCard.propTypes = {
  experienceData: PropTypes.arrayOf(
    PropTypes.shape({
      role: PropTypes.string.isRequired,
      company: PropTypes.string.isRequired,
      period: PropTypes.string.isRequired,
      bullets: PropTypes.arrayOf(PropTypes.string).isRequired,
    })
  ).isRequired,
};

export default ExperienceCard;
