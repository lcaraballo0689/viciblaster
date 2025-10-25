import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Badge } from "../ui/badge";
import { Progress } from "../ui/progress";
import { PhoneCall, Clock, Phone } from "lucide-react";

interface CurrentCallsData {
  inProgress: number;
  waiting: number;
  completed: number;
  failed: number;
}

interface ActivityWidgetProps {
  currentCalls: CurrentCallsData;
  dialingLevel: number;
  callsPerHour: number;
  expectedCallsPerHour: number;
}

export function ActivityWidget({
  currentCalls,
  dialingLevel,
  callsPerHour,
  expectedCallsPerHour,
}: ActivityWidgetProps) {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex-shrink-0">
        <CardTitle>Actividad en Tiempo Real</CardTitle>
        <CardDescription>Estado actual de las llamadas</CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg border border-green-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <PhoneCall className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-slate-900">En Llamada</p>
                <p className="text-slate-500 text-sm">Activas ahora</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-slate-900 text-2xl">{currentCalls.inProgress}</p>
              <div className="flex items-center gap-1 justify-end">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-xs text-green-600">En vivo</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Clock className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-slate-900">En Espera</p>
                <p className="text-slate-500 text-sm">Disponibles</p>
              </div>
            </div>
            <p className="text-slate-900 text-2xl">{currentCalls.waiting}</p>
          </div>

          <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-slate-200 rounded-lg">
                <Phone className="w-5 h-5 text-slate-600" />
              </div>
              <p className="text-slate-900">Completadas</p>
            </div>
            <p className="text-slate-900 text-2xl">
              {currentCalls.completed.toLocaleString()}
            </p>
            <p className="text-slate-500 text-sm mt-1">Hoy</p>
          </div>

          <div className="p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-200">
            <div className="flex items-center justify-between mb-2">
              <p className="text-slate-900">Nivel de Marcación</p>
              <Badge className="bg-purple-600">{dialingLevel}%</Badge>
            </div>
            <Progress value={dialingLevel} className="h-2 mb-2" />
            <p className="text-slate-600 text-sm">
              {callsPerHour} de {expectedCallsPerHour} /hora
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
