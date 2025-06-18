// components/EducationCard.jsx
import PropTypes from "prop-types";
import {
  Card,
  CardHeader,
  CardBody,
  Typography,
} from "@material-tailwind/react";

export function EducationCard({ educationData }) {
  return (
    <section className="w-full max-w-screen-lg mx-auto px-4">
      <Card
        color="white"
        shadow={true}
        className="rounded-xl overflow-hidden hover:shadow-xl transition-shadow duration-300"
      >
        {/* Section header with gradient background */}
        <CardHeader
          floated={false}
          className="bg-gradient-to-r from-blue-500 to-teal-400 p-6 flex items-center justify-between"
        >
          <Typography variant="h6" className="text-white">
            Education
          </Typography>
        </CardHeader>

        {/* List of education items */}
        <CardBody className="p-6 space-y-6">
          <div className="grid grid-cols-1 gap-6">
            {educationData.map(({ id, degree, institution, period, thesis, gpa }) => (
              <Card
                key={id}
                color="white"
                shadow={false}
                className="rounded-xl overflow-hidden transition-shadow duration-300"
              >
                <CardBody className="p-4">
                  <Typography variant="h6" className="text-blue-gray-800 mb-1">
                    {degree}
                  </Typography>
                  <Typography variant="small" className="text-gray-500 mb-2">
                    {period}
                  </Typography>
                  <Typography className="text-sm text-gray-600 mb-1">
                    {institution}
                  </Typography>
                  <Typography className="text-sm text-gray-700 mb-2">
                    {thesis}
                  </Typography>
                  <Typography variant="small" className="text-blue-gray-500">
                    GPA: {gpa}
                  </Typography>
                </CardBody>
              </Card>
            ))}
          </div>
        </CardBody>
      </Card>
    </section>
  );
}

EducationCard.propTypes = {
  educationData: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      degree: PropTypes.string.isRequired,
      institution: PropTypes.string.isRequired,
      period: PropTypes.string.isRequired,
      thesis: PropTypes.string,
      gpa: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    })
  ).isRequired,
};

export default EducationCard;
