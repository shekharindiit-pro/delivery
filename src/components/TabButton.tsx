import React from "react";
import { Icon } from "@iconify/react";

export interface TabButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: string;
  isActive?: boolean;
  children: React.ReactNode;
}

const TabButton: React.FC<TabButtonProps> = ({
  icon,
  isActive = false,
  children,
  className = "",
  ...props
}) => {
  const baseClasses =
    "px-5 py-3 text-[15px] font-medium rounded-xl mr-2 mb-0 transition-all";
  const activeClasses = isActive
    ? "bg-primary text-white"
    : "bg-primary/10 text-primary";

  const classes = `${baseClasses} ${activeClasses} ${className}`;

  return (
    <button className={classes} {...props}>
      <span className="flex items-center gap-2">
        {icon && <Icon icon={icon} className="text-lg" />}
        {children}
      </span>
    </button>
  );
};

export default TabButton;

