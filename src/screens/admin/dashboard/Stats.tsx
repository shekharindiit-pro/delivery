import { ICONS } from "@/contants/icons";
import { StatsCardsGrid } from "@/components/StatsCardsGrid";

export type DashboardStats = {
  onTimePerformance: number;
  grossProfit: number;
  atRiskDeliveries: number;
};

const formatCurrency = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

const Stats = ({
  stats,
  loading = false,
}: {
  stats: DashboardStats;
  loading?: boolean;
}) => {
  return (
    <StatsCardsGrid
      loading={loading}
      cards={[
        {
          label: "On-Time Performance",
          value: `${stats.onTimePerformance}%`,
          icon: ICONS.statusUp,
          iconAlt: "performance",
          iconBgColor: "#e5feef",
        },
        {
          label: "Gross Profit",
          value: formatCurrency(stats.grossProfit),
          icon: ICONS.dollar,
          iconAlt: "profit",
          iconBgColor: "#eff1f8",
        },
        {
          label: "At-Risk Deliveries",
          value: stats.atRiskDeliveries,
          icon: ICONS.information,
          iconAlt: "risk",
          iconBgColor: "#fef2f2",
        },
      ]}
      columns={{ mobile: 1, tablet: 2, desktop: 3, xl: 3 }}
    />
  );
};

export default Stats;
