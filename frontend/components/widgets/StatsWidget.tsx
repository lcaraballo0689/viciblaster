import { Card, CardContent } from "../ui/card";
import { LineChart, Line, ResponsiveContainer } from "recharts";
import { TrendingUp, LucideIcon } from "lucide-react";

interface StatsWidgetProps {
  title: string;
  value: string;
  change: string;
  icon: LucideIcon;
  color: string;
  bgColor: string;
  trend: "up" | "down";
  chartData: Array<{ value: number }>;
  chartColor: string;
}

export function StatsWidget({
  title,
  value,
  change,
  icon: Icon,
  color,
  bgColor,
  trend,
  chartData,
  chartColor,
}: StatsWidgetProps) {
  return (
    <Card className="relative overflow-hidden h-full">
      {/* Gráfico de fondo - Línea sutil */}
      <div className="absolute inset-0 opacity-8">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <Line
              type="monotone"
              dataKey="value"
              stroke={chartColor}
              strokeWidth={1.5}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Contenido principal */}
      <CardContent className="p-6 relative z-10 h-full flex items-center">
        <div className="flex items-center justify-between w-full">
          <div className="flex-1">
            <p className="text-slate-600 text-sm mb-1">{title}</p>
            <p className="text-slate-900 text-2xl mb-1">{value}</p>
            <div className="flex items-center gap-1">
              {trend === "up" ? (
                <TrendingUp className="w-3.5 h-3.5 text-green-600" />
              ) : (
                <TrendingUp className="w-3.5 h-3.5 text-red-600 rotate-180" />
              )}
              <span
                className={`text-sm ${
                  trend === "up" ? "text-green-600" : "text-red-600"
                }`}
              >
                {change}
              </span>
            </div>
          </div>
          <div className={`p-3 rounded-lg ${bgColor}`}>
            <Icon className={`w-6 h-6 ${color}`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
