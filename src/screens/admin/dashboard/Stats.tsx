import { ICONS } from "@/contants/icons";
import { StatsCardsGrid } from "@/components/StatsCardsGrid";

const Stats = () => {
  return (
    <StatsCardsGrid
      cards={[
        {
          label: "On-Time Performance",
          value: "87%",
          icon: ICONS.statusUp,
          iconAlt: "performance",
          iconBgColor: "#e5feef",
        },
        {
          label: "Gross Profit",
          value: "$12,800",
          icon: ICONS.dollar,
          iconAlt: "profit",
          iconBgColor: "#eff1f8",
        },
        {
          label: "At-Risk Deliveries",
          value: 18,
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
