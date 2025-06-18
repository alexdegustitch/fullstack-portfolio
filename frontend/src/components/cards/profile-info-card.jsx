// components/ProfileInfoCard.jsx
import PropTypes from "prop-types";
import React from "react";
import {
  Card,
  CardHeader,
  CardBody,
  CardFooter,
  Typography,
} from "@material-tailwind/react";

export function ProfileInfoCard({ contactInfoData }) {
  const { title, description, details, action } = contactInfoData;
  const detailObj = Array.isArray(details) && details.length > 0 ? details[0] : {};

  return (
    <section className="w-full max-w-screen-lg mx-auto px-4">
      <Card
        color="white"
        shadow={true}
        className="rounded-xl overflow-hidden hover:shadow-xl transition-shadow duration-300"
      >
        {/* Header with gradient background */}
        <CardHeader
          floated={false}
          className="bg-gradient-to-r from-blue-500 to-teal-400 p-6 flex items-center justify-between flex-wrap gap-4"
        >
          <Typography variant="h6" className="text-white">
            {title}
          </Typography>
          {action && <div>{action}</div>}
        </CardHeader>

        {/* Body with description & responsive grid for details */}
        <CardBody className="p-6">
          {description && (
            <Typography variant="small" className="text-gray-600 mb-4">
              {description}
            </Typography>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {Object.entries(detailObj).map(([key, value]) => (
              <div key={key}>
                <Typography
                  variant="small"
                  color="blue-gray"
                  className="font-semibold capitalize mb-1"
                >
                  {key.replace(/([A-Z])/g, " $1")}
                </Typography>
                {typeof value === "string" ? (
                  <Typography variant="small" className="text-gray-500">
                    {value}
                  </Typography>
                ) : (
                  value
                )}
              </div>
            ))}
          </div>
        </CardBody>

        {action && (
          <CardFooter className="p-6 border-t border-gray-100">
            <div className="flex justify-end">{action}</div>
          </CardFooter>
        )}
      </Card>
    </section>
  );
}

ProfileInfoCard.propTypes = {
  contactInfoData: PropTypes.shape({
    title: PropTypes.string.isRequired,
    description: PropTypes.string,
    details: PropTypes.arrayOf(PropTypes.object).isRequired,
    action: PropTypes.node,
  }).isRequired,
};

export default ProfileInfoCard;
