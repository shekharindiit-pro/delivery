import React from "react";
import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export interface LineChartData {
  name: string;
  [key: string]: string | number;
}

interface LineChartProps {
  title: string;
  data: LineChartData[];
  dataKeys: Array<{
    key: string;
    name: string;
    color: string;
  }>;
  height?: number;
}

const LineChart: React.FC<LineChartProps> = ({
  title,
  data,
  dataKeys,
  height = 350,
}) => {
  return (
    <div className="bg-white border border-border-color/20 rounded-2xl shadow-medium overflow-hidden transition-all duration-300 hover:shadow-large h-full">
      <div className="bg-primary p-6 border-b border-border-color/30">
        <h5 className="text-xl font-bold text-white mb-0 flex items-center gap-2">
          {title}
        </h5>
      </div>
      <div className="p-6">
        <ResponsiveContainer width="100%" height={height}>
          <RechartsLineChart
            data={data}
            margin={{ top: 5, right: 30, left: -10, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
            <XAxis
              dataKey="name"
              stroke="#8391a1"
              style={{ fontSize: "12px" }}
            />
            <YAxis stroke="#8391a1" style={{ fontSize: "12px" }} />
            <Tooltip
              contentStyle={{
                backgroundColor: "#fff",
                border: "1px solid #e0e0e0",
                borderRadius: "8px",
                boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
              }}
            />
            <Legend wrapperStyle={{ paddingTop: "20px" }} iconType="line" />
            {dataKeys.map((item) => (
              <Line
                key={item.key}
                type="monotone"
                dataKey={item.key}
                name={item.name}
                stroke={item.color}
                strokeWidth={2}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
            ))}
          </RechartsLineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default LineChart;
