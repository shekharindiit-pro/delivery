import React from "react";

export interface StatsCardProps {
  label: string;
  value: string | number;
  icon: string;
  iconAlt?: string;
  iconBgColor?: string;
  labelClassName?: string;
  valueClassName?: string;
  className?: string;
}

/**
 * Reusable Stats Card Component
 * 
 * Displays a statistic with a label, value, and icon in a card format.
 * 
 * @example
 * <StatsCard
 *   label="Total Sites"
 *   value={11}
 *   icon={ICONS.officeBuildingIcon}
 *   iconBgColor="#fff7ed"
 * />
 */
export const StatsCard: React.FC<StatsCardProps> = ({
  label,
  value,
  icon,
  iconAlt = "stat-icon",
  iconBgColor = "#eff1f8",
  labelClassName = "",
  valueClassName = "",
  className = "",
}) => {
  return (
    <div
      className={`bg-white rounded-[16px] p-3 sm:p-4 flex flex-col ${className}`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-col gap-2 sm:gap-2.5 flex-1 min-w-0">
          <p
            className={[
              "text-[12px] sm:text-[14px] font-normal text-[#888889] leading-snug break-words",
              labelClassName,
            ].join(" ")}
          >
            {label}
          </p>
          <p
            className={[
              "text-[20px] sm:text-[24px] font-bold text-[#070f1b] leading-[24px] break-words",
              valueClassName,
            ].join(" ")}
          >
            {typeof value === "number" ? value.toLocaleString() : value}
          </p>
        </div>
        <div
          className="rounded-[16px] p-2 sm:p-3 shrink-0"
          style={{ backgroundColor: iconBgColor }}
        >
          <img
            src={icon}
            alt={iconAlt}
            className="w-6 h-6 sm:w-7 sm:h-7"
          />
        </div>
      </div>
    </div>
  );
};

