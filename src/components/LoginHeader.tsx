import React from "react";

interface LoginHeaderProps {
  title: string;
  title2?: string;
  description?: string;
}

const LoginHeader: React.FC<LoginHeaderProps> = ({
  title,
  title2,
  description,
}) => {
  return (
    <div className="mb-3">
      <h2 className="text-3xl font-semibold text-dark-color">
        {title} <span className="text-primary">{title2}</span>
      </h2>
      {description && (
        <p className="text-sm text-font-color mt-1">{description}</p>
      )}
    </div>
  );
};

export default LoginHeader;
