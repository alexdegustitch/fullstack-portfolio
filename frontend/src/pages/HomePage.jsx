import React from "react";
import { Card, CardBody, Typography } from "@material-tailwind/react";

export function HomePage() {
  return (
    <div className="flex justify-center items-center min-h-[80vh] p-8">
      <Card className="max-w-6xl w-full p-6">
        <CardBody>
          <Typography variant="h4" color="blue-gray" className="mb-4">
            Hi, I’m Aleksandar Paripović
          </Typography>
          <Typography>
            I'm a software engineer with a passion for building reliable systems and
            exploring how things work. I love blending creativity with logic, and
            I'm excited to show you a set of mini projects that reflect how I
            think and code.
          </Typography>
        </CardBody>
      </Card>
    </div>
  );
}

export default HomePage;