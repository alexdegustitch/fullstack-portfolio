// components/cards/profile-header-card.jsx
import React from "react";
import PropTypes from "prop-types";
import { Card, Avatar, Typography } from "@material-tailwind/react";

export function ProfileHeaderCard({ avatarSrc, name, role }) {
  return (
    <Card
      color="white"
      shadow={true}
      className="self-start mx-5 rounded-xl overflow-hidden hover:shadow-lg transition-shadow duration-300"
    >
      {/* Header content - enlarged for prominence */}
      <div className="p-8 flex items-center gap-6">
        <Avatar
          src={avatarSrc}
          alt={name}
          variant="circular"
          className="h-24 w-24 rounded-full shadow-md"
        />
        <div>
          <Typography variant="h4" className="text-blue-gray-900">
            {name}
          </Typography>
          <Typography variant="lead" className="text-gray-600 mt-1">
            {role}
          </Typography>
        </div>
      </div>
    </Card>
  );
}

ProfileHeaderCard.propTypes = {
  avatarSrc: PropTypes.string.isRequired,
  name: PropTypes.string.isRequired,
  role: PropTypes.string,
};

ProfileHeaderCard.defaultProps = {
  role: "",
};

export default ProfileHeaderCard;