import React from "react";
import { Icon } from "@iconify/react";

export type ButtonVariant =
  | "primary"
  | "danger"
  | "secondary"
  | "outline"
  | "success"
  | "icon"
  | "social"
  | "ghost";

export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: string;
  iconPosition?: "left" | "right";
  fullWidth?: boolean;
  isLoading?: boolean;
  children?: React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({
  variant = "primary",
  size = "md",
  icon,
  iconPosition = "left",
  fullWidth = false,
  isLoading = false,
  children,
  className = "",
  disabled,
  ...props
}) => {
  const baseClasses =
    "inline-flex items-center justify-center font-semibold transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed";

  const variantClasses = {
    primary:
      "text-white border-none bg-[linear-gradient(122.412deg,#0882DF_5.82%,#00DAAE_109.66%)] hover:brightness-[1.03] active:brightness-[0.98] focus:ring-primary/30 shadow-[0px_10px_28px_rgba(0,17,31,0.18)]",
    danger:
      "bg-[#ea5455] text-white border-none hover:bg-[#d93f3f] hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(234,84,85,0.3)] active:translate-y-0 focus:ring-[#ea5455]/50",
    secondary:
      "bg-transparent text-black/50 border border-[#e0e0e0] hover:bg-gray-50 focus:ring-gray-300/50",
    outline:
      "bg-white text-dark-color border border-border-color/50 hover:bg-gray-50 hover:border-primary/40 focus:ring-primary/20",
    success:
      "bg-[#28c76f] text-white border-none hover:bg-[#24b563] hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(40,199,111,0.3)] active:translate-y-0 focus:ring-[#28c76f]/50",
    icon: "bg-primary text-white border-none hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(43,90,172,0.3)] active:translate-y-0 focus:ring-primary/50",
    social:
      "bg-white text-[#101316] border-2 border-[#dadada] hover:border-primary hover:text-primary hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(43,90,172,0.2)] focus:ring-primary/20",
    ghost:
      "bg-transparent text-font-color border-none hover:text-dark-color hover:bg-transparent focus:ring-gray-300/50",
  };

  const sizeClasses = {
    sm: "h-9 px-3 text-sm rounded-lg",
    md: "h-11 px-4 md:px-6 rounded-lg text-sm",
    lg: "h-14 px-6 rounded-2xl text-base",
  };

  const iconSizeClasses = {
    sm: "w-[32px] min-w-[32px] h-[32px] rounded-lg",
    md: "w-[38px] min-w-[38px] h-[38px] rounded-lg",
    lg: "w-[44px] min-w-[44px] h-[44px] rounded-xl",
  };

  // Special handling for icon-only buttons
  const isIconOnly = variant === "icon" && !children;
  const sizeClass = isIconOnly ? iconSizeClasses[size] : sizeClasses[size];
  const widthClass = fullWidth ? "w-full" : "";

  const classes = `${baseClasses} ${variantClasses[variant]} ${sizeClass} ${widthClass} ${className}`;

  const renderIcon = () => {
    if (!icon && !isLoading) return null;

    const iconElement = isLoading ? (
      <Icon
        icon="svg-spinners:3-dots-fade"
        className={`${size === "sm" ? "text-base" : "text-lg"} ${
          iconPosition === "right" ? "ml-2" : "mr-2"
        }`}
      />
    ) : icon ? (
      <Icon
        icon={icon}
        className={`${size === "sm" ? "text-base" : "text-lg"} ${
          children
            ? iconPosition === "right"
              ? "ml-2"
              : "mr-2"
            : ""
        }`}
      />
    ) : null;

    return iconElement;
  };

  return (
    <button
      className={classes}
      disabled={disabled || isLoading}
      {...props}
    >
      {iconPosition === "left" && renderIcon()}
      {children}
      {iconPosition === "right" && renderIcon()}
    </button>
  );
};

export default Button;

