import { Card, CardContent } from "../ui/card";
import { Progress } from "../ui/progress";
import { AreaChart, Area, ResponsiveContainer } from "recharts";
import { LucideIcon } from "lucide-react";

interface KPIWidgetProps {
  title: string;
  value: string;
  subtitle: string;
  icon: LucideIcon;
  color: string;
  bgColor: string;
  progress?: number;
  chartData: Array<{ value: number }>;
  chartColor: string;
}

export function KPIWidget({
  title,
  value,
  subtitle,
  icon: Icon,
  color,
  bgColor,
  progress,
  chartData,
  chartColor,
}: KPIWidgetProps) {
  return (
    <Card className="relative overflow-hidden h-full">
      {/* Gráfico de fondo */}
      <div className="absolute inset-0 opacity-10">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <Area
              type="monotone"
              dataKey="value"
              stroke={chartColor}
              fill={chartColor}
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Contenido principal */}
      <CardContent className="p-6 relative z-10 h-full flex flex-col">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <p className="text-slate-600 text-sm mb-1">{title}</p>
            <p className="text-slate-900 text-3xl mb-1">{value}</p>
            <p className="text-slate-500 text-xs">{subtitle}</p>
          </div>
          <div className={`p-3 rounded-lg ${bgColor}`}>
            <Icon className={`w-6 h-6 ${color}`} />
          </div>
        </div>
        {progress !== undefined && (
          <div className="space-y-1 mt-auto">
            <Progress value={progress} className="h-2" />
            <p className="text-xs text-slate-500 text-right">{progress}%</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
