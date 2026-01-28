import React from "react";
import { Sentry } from "react-activity";

interface LoaderProps {
  color?: string;
  size?: number;
  speed?: number;
}

const Loader: React.FC<LoaderProps> = ({
  color = "#2b5aac",
  size = 20,
  speed = 1
}) => {
  return (
    <Sentry color={color} size={size} speed={speed} animating={true} />
  );
};

export default Loader;