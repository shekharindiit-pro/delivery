import React from "react";
import { StatsCard, StatsCardProps } from "./StatsCard";

export interface StatsCardsGridProps {
  cards: StatsCardProps[];
  columns?: {
    mobile?: number;
    tablet?: number;
    desktop?: number;
    xl?: number;
  };
  className?: string;
  containerClassName?: string;
  /** When true, every card shows a spinner instead of its value (while data loads). */
  loading?: boolean;
}

/**
 * Reusable Stats Cards Grid Component
 * 
 * Displays multiple stat cards in a responsive grid layout.
 * 
 * @example
 * <StatsCardsGrid
 *   cards={[
 *     {
 *       label: "Total Sites",
 *       value: 11,
 *       icon: ICONS.officeBuildingIcon,
 *       iconBgColor: "#fff7ed",
 *     },
 *     {
 *       label: "Total Routes",
 *       value: 59,
 *       icon: ICONS.mapTwoIcon,
 *       iconBgColor: "#feefff",
 *     },
 *   ]}
 * />
 */
export const StatsCardsGrid: React.FC<StatsCardsGridProps> = ({
  cards,
  columns = {
    mobile: 1,
    tablet: 2,
    desktop: 3,
    xl: 5,
  },
  className = "",
  containerClassName = "",
  loading = false,
}) => {
  // Map column numbers to Tailwind grid classes (using full class names for Tailwind JIT)
  const getMobileCols = (cols?: number): string => {
    if (!cols) return "grid-cols-1";
    const map: Record<number, string> = {
      1: "grid-cols-1",
      2: "grid-cols-2",
      3: "grid-cols-3",
      4: "grid-cols-4",
      5: "grid-cols-5",
      6: "grid-cols-6",
    };
    return map[cols] || "grid-cols-1";
  };

  const getTabletCols = (cols?: number): string => {
    if (!cols) return "sm:grid-cols-2";
    const map: Record<number, string> = {
      1: "sm:grid-cols-1",
      2: "sm:grid-cols-2",
      3: "sm:grid-cols-3",
      4: "sm:grid-cols-4",
      5: "sm:grid-cols-5",
      6: "sm:grid-cols-6",
    };
    return map[cols] || "sm:grid-cols-2";
  };

  const getDesktopCols = (cols?: number): string => {
    if (!cols) return "lg:grid-cols-3";
    const map: Record<number, string> = {
      1: "lg:grid-cols-1",
      2: "lg:grid-cols-2",
      3: "lg:grid-cols-3",
      4: "lg:grid-cols-4",
      5: "lg:grid-cols-5",
      6: "lg:grid-cols-6",
    };
    return map[cols] || "lg:grid-cols-3";
  };

  const getXlCols = (cols?: number): string => {
    if (!cols) return "xl:grid-cols-5";
    const map: Record<number, string> = {
      1: "xl:grid-cols-1",
      2: "xl:grid-cols-2",
      3: "xl:grid-cols-3",
      4: "xl:grid-cols-4",
      5: "xl:grid-cols-5",
      6: "xl:grid-cols-6",
    };
    return map[cols] || "xl:grid-cols-5";
  };

  const gridClasses = [
    "grid",
    getMobileCols(columns.mobile),
    getTabletCols(columns.tablet),
    getDesktopCols(columns.desktop),
    getXlCols(columns.xl),
    "gap-3 sm:gap-4",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      className={`bg-[#f8f8fa] rounded-[20px] p-3 sm:p-4 w-full ${containerClassName}`}
    >
      <div className={gridClasses}>
        {cards.map((card, index) => (
          <StatsCard key={index} {...card} loading={loading || card.loading} />
        ))}
      </div>
    </div>
  );
};

