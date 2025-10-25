import { useState, useEffect, useMemo } from "react";
import { UserGreeting } from "./UserGreeting";
import { Badge } from "./ui/badge";
import {
  Activity,
  PhoneCall,
  BarChart3,
  Users,
  Clock,
  TrendingUp,
  Phone,
  Settings,
  Edit3,
  ShoppingBag,
  X,
  Trash2,
  RotateCcw,
  Maximize2,
  Minimize2,
  Eye,
  EyeOff,
} from "lucide-react";
import { KPIWidget } from "./widgets/KPIWidget";
import { StatsWidget } from "./widgets/StatsWidget";
import { ListsWidget } from "./widgets/ListsWidget";
import { ActivityWidget } from "./widgets/ActivityWidget";
import { WidgetMarketplace, WidgetDefinition } from "./WidgetMarketplace";
import { ContextMenu } from "./ContextMenu";
import { Responsive, WidthProvider, Layout } from "react-grid-layout";
import { toast } from "sonner@2.0.3";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";

const ResponsiveGridLayout = WidthProvider(Responsive);

interface DashboardProps {
  username: string;
}

interface WidgetLayout extends Layout {
  i: string;
}

interface WidgetState {
  id: string;
  enabled: boolean;
  isPaid: boolean;
}

export function Dashboard({ username }: DashboardProps) {
  const [isEditMode, setIsEditMode] = useState(false);
  const [marketplaceOpen, setMarketplaceOpen] = useState(false);

  // Generar datos para gráficos de fondo
  const generateChartData = (
    points: number,
    trend: "up" | "down" | "stable" = "up"
  ) => {
    const data = [];
    let value = 30;
    for (let i = 0; i < points; i++) {
      if (trend === "up") {
        value += Math.random() * 10 + 2;
      } else if (trend === "down") {
        value += Math.random() * 5 - 3;
      } else {
        value += Math.random() * 6 - 3;
      }
      value = Math.max(20, Math.min(100, value));
      data.push({ value });
    }
    return data;
  };

  // Mock data para widgets
  const listsData = [
    {
      id: "100",
      name: "Lista General 2025",
      total: 5000,
      contacted: 3250,
      progress: 65,
    },
    {
      id: "101",
      name: "Leads Calificados",
      total: 2500,
      contacted: 1875,
      progress: 75,
    },
    {
      id: "102",
      name: "Prospectos Octubre",
      total: 3200,
      contacted: 1280,
      progress: 40,
    },
    {
      id: "103",
      name: "Base Activa",
      total: 1800,
      contacted: 1440,
      progress: 80,
    },
  ];

  const activeLists = listsData.filter((list) => list.progress < 100).length;
  const callsPerHour = 342;
  const expectedCallsPerHour = 400;
  const dialingLevel = Math.round((callsPerHour / expectedCallsPerHour) * 100);

  const currentCalls = {
    inProgress: 28,
    waiting: 14,
    completed: 1247,
    failed: 89,
  };

  // Definición de todos los widgets disponibles
  const allWidgets: WidgetDefinition[] = [
    {
      id: "dialing-level",
      name: "Nivel de Marcación",
      description: "Monitorea el nivel de marcación en tiempo real",
      category: "kpi",
      isPaid: false,
      icon: Activity,
      defaultSize: { w: 3, h: 2 },
      installed: true,
      rating: 4.8,
    },
    {
      id: "calls-in-progress",
      name: "Llamadas en Curso",
      description: "Visualiza las llamadas activas actualmente",
      category: "kpi",
      isPaid: false,
      icon: PhoneCall,
      defaultSize: { w: 3, h: 2 },
      installed: true,
      rating: 4.9,
    },
    {
      id: "active-lists",
      name: "Listas Activas",
      description: "Resumen de listas activas en el sistema",
      category: "kpi",
      isPaid: false,
      icon: BarChart3,
      defaultSize: { w: 3, h: 2 },
      installed: true,
      rating: 4.7,
    },
    {
      id: "available-agents",
      name: "Agentes Disponibles",
      description: "Cantidad de agentes disponibles para recibir llamadas",
      category: "kpi",
      isPaid: false,
      icon: Users,
      defaultSize: { w: 3, h: 2 },
      installed: true,
      rating: 4.6,
    },
    {
      id: "average-time",
      name: "Tiempo Promedio",
      description: "Tiempo promedio de llamadas",
      category: "kpi",
      isPaid: false,
      icon: Clock,
      defaultSize: { w: 3, h: 2 },
      installed: true,
      rating: 4.5,
    },
    {
      id: "success-rate",
      name: "Tasa de Éxito",
      description: "Porcentaje de llamadas exitosas",
      category: "kpi",
      isPaid: false,
      icon: TrendingUp,
      defaultSize: { w: 3, h: 2 },
      installed: true,
      rating: 4.9,
    },
    {
      id: "total-calls",
      name: "Llamadas Totales",
      description: "Total de llamadas realizadas",
      category: "kpi",
      isPaid: false,
      icon: Phone,
      defaultSize: { w: 3, h: 2 },
      installed: true,
      rating: 4.8,
    },
    {
      id: "lists-progress",
      name: "Avance por Lista",
      description: "Tabla detallada del progreso de cada lista",
      category: "list",
      isPaid: false,
      icon: BarChart3,
      defaultSize: { w: 12, h: 4 },
      installed: true,
      rating: 4.7,
    },
    {
      id: "activity-realtime",
      name: "Actividad en Tiempo Real",
      description: "Dashboard de actividad en vivo del call center",
      category: "activity",
      isPaid: false,
      icon: Activity,
      defaultSize: { w: 12, h: 3 },
      installed: true,
      rating: 4.9,
    },
    // Widgets de pago (ejemplos)
    {
      id: "advanced-analytics",
      name: "Analítica Avanzada",
      description: "Gráficos avanzados con predicciones y tendencias",
      category: "chart",
      isPaid: true,
      price: 29.99,
      icon: TrendingUp,
      defaultSize: { w: 6, h: 4 },
      installed: false,
      rating: 4.9,
    },
    {
      id: "ai-insights",
      name: "Insights con IA",
      description: "Recomendaciones inteligentes basadas en IA",
      category: "chart",
      isPaid: true,
      price: 49.99,
      icon: Activity,
      defaultSize: { w: 6, h: 3 },
      installed: false,
      rating: 5.0,
    },
    {
      id: "heat-maps",
      name: "Mapas de Calor",
      description: "Visualización de actividad por hora y día",
      category: "chart",
      isPaid: true,
      price: 19.99,
      icon: BarChart3,
      defaultSize: { w: 6, h: 3 },
      installed: false,
      rating: 4.7,
    },
  ];

  const [widgets, setWidgets] = useState<WidgetState[]>(() => {
    const saved = localStorage.getItem("dashboardWidgets");
    if (saved) {
      return JSON.parse(saved);
    }
    // Por defecto, todos los widgets gratuitos están habilitados
    return allWidgets.map((w) => ({
      id: w.id,
      enabled: !w.isPaid,
      isPaid: w.isPaid,
    }));
  });

  const [layouts, setLayouts] = useState<{ lg: WidgetLayout[] }>(() => {
    const saved = localStorage.getItem("dashboardLayouts");
    if (saved) {
      return JSON.parse(saved);
    }
    // Layout por defecto
    return {
      lg: [
        { i: "dialing-level", x: 0, y: 0, w: 3, h: 2 },
        { i: "calls-in-progress", x: 3, y: 0, w: 3, h: 2 },
        { i: "active-lists", x: 6, y: 0, w: 3, h: 2 },
        { i: "available-agents", x: 9, y: 0, w: 3, h: 2 },
        { i: "average-time", x: 0, y: 2, w: 3, h: 2 },
        { i: "success-rate", x: 3, y: 2, w: 3, h: 2 },
        { i: "total-calls", x: 6, y: 2, w: 3, h: 2 },
        { i: "lists-progress", x: 0, y: 4, w: 12, h: 4 },
        { i: "activity-realtime", x: 0, y: 8, w: 12, h: 3 },
      ],
    };
  });

  useEffect(() => {
    localStorage.setItem("dashboardWidgets", JSON.stringify(widgets));
  }, [widgets]);

  useEffect(() => {
    localStorage.setItem("dashboardLayouts", JSON.stringify(layouts));
  }, [layouts]);

  const handleLayoutChange = (currentLayout: Layout[], allLayouts: any) => {
    setLayouts(allLayouts);
  };

  const handleInstallWidget = (widgetId: string) => {
    const widget = allWidgets.find((w) => w.id === widgetId);
    if (!widget) return;

    // Activar el widget
    setWidgets((prev) =>
      prev.map((w) => (w.id === widgetId ? { ...w, enabled: true } : w))
    );

    // Añadir al layout si no existe
    setLayouts((prev) => {
      const exists = prev.lg.some((item) => item.i === widgetId);
      if (!exists) {
        const maxY = Math.max(...prev.lg.map((item) => item.y + item.h), 0);
        return {
          lg: [
            ...prev.lg,
            {
              i: widgetId,
              x: 0,
              y: maxY,
              w: widget.defaultSize.w,
              h: widget.defaultSize.h,
            },
          ],
        };
      }
      return prev;
    });

    // Actualizar installed en allWidgets (esto es solo para el estado local)
    const widgetIndex = allWidgets.findIndex((w) => w.id === widgetId);
    if (widgetIndex !== -1) {
      allWidgets[widgetIndex].installed = true;
    }
  };

  const handleUninstallWidget = (widgetId: string) => {
    setWidgets((prev) =>
      prev.map((w) => (w.id === widgetId ? { ...w, enabled: false } : w))
    );

    const widgetIndex = allWidgets.findIndex((w) => w.id === widgetId);
    if (widgetIndex !== -1) {
      allWidgets[widgetIndex].installed = false;
    }
  };

  const toggleEditMode = () => {
    setIsEditMode(!isEditMode);
  };

  const removeWidget = (widgetId: string) => {
    handleUninstallWidget(widgetId);
  };

  const resetLayout = () => {
    localStorage.removeItem("dashboardLayouts");
    setLayouts({
      lg: [
        { i: "dialing-level", x: 0, y: 0, w: 3, h: 2 },
        { i: "calls-in-progress", x: 3, y: 0, w: 3, h: 2 },
        { i: "active-lists", x: 6, y: 0, w: 3, h: 2 },
        { i: "available-agents", x: 9, y: 0, w: 3, h: 2 },
        { i: "average-time", x: 0, y: 2, w: 3, h: 2 },
        { i: "success-rate", x: 3, y: 2, w: 3, h: 2 },
        { i: "total-calls", x: 6, y: 2, w: 3, h: 2 },
        { i: "lists-progress", x: 0, y: 4, w: 12, h: 4 },
        { i: "activity-realtime", x: 0, y: 8, w: 12, h: 3 },
      ],
    });
    toast.success("Layout restablecido a valores por defecto");
  };

  const resetAllWidgets = () => {
    localStorage.removeItem("dashboardWidgets");
    setWidgets(
      allWidgets.map((w) => ({
        id: w.id,
        enabled: !w.isPaid,
        isPaid: w.isPaid,
      }))
    );
    toast.success("Widgets restablecidos a valores por defecto");
  };

  // Menú contextual para el dashboard
  const dashboardMenuItems = [
    {
      label: isEditMode ? "Desactivar Edición" : "Activar Edición",
      icon: isEditMode ? <Eye className="w-4 h-4" /> : <Edit3 className="w-4 h-4" />,
      action: toggleEditMode,
    },
    {
      label: "Marketplace de Widgets",
      icon: <ShoppingBag className="w-4 h-4" />,
      action: () => setMarketplaceOpen(true),
      separator: true,
    },
    {
      label: "Restaurar Layout",
      icon: <RotateCcw className="w-4 h-4" />,
      action: resetLayout,
      separator: true,
    },
    {
      label: "Restablecer Widgets",
      icon: <Trash2 className="w-4 h-4" />,
      action: resetAllWidgets,
      variant: "danger" as const,
    },
  ];

  // Función para crear menú contextual de widget
  const getWidgetMenuItems = (widgetId: string) => {
    const widget = allWidgets.find((w) => w.id === widgetId);
    if (!widget) return [];

    return [
      {
        label: "Configurar Widget",
        icon: <Settings className="w-4 h-4" />,
        action: () => {
          toast.info(`Configurar widget: ${widget.name}`);
        },
      },
      {
        label: "Desactivar Widget",
        icon: <EyeOff className="w-4 h-4" />,
        action: () => {
          removeWidget(widgetId);
          toast.success(`Widget desactivado: ${widget.name}`);
        },
        separator: true,
        variant: "danger" as const,
      },
    ];
  };

  // Actualizar installed basado en widgets enabled
  const updatedWidgets = useMemo(() => {
    return allWidgets.map((w) => ({
      ...w,
      installed: widgets.find((ws) => ws.id === w.id)?.enabled || false,
    }));
  }, [widgets]);

  const renderWidget = (widgetId: string) => {
    const widget = allWidgets.find((w) => w.id === widgetId);
    if (!widget) return null;

    const widgetState = widgets.find((w) => w.id === widgetId);
    if (!widgetState?.enabled) return null;

    let content = null;

    switch (widgetId) {
      case "dialing-level":
        content = (
          <KPIWidget
            title="Nivel de Marcación"
            value={`${dialingLevel}%`}
            subtitle={`${callsPerHour} llamadas/hora`}
            icon={Activity}
            color="text-green-600"
            bgColor="bg-green-100"
            progress={dialingLevel}
            chartData={generateChartData(24, "up")}
            chartColor="#16a34a"
          />
        );
        break;
      case "calls-in-progress":
        content = (
          <KPIWidget
            title="Llamadas en Curso"
            value={currentCalls.inProgress.toString()}
            subtitle={`${currentCalls.completed.toLocaleString()} completadas hoy`}
            icon={PhoneCall}
            color="text-purple-600"
            bgColor="bg-purple-100"
            chartData={generateChartData(24, "stable")}
            chartColor="#9333ea"
          />
        );
        break;
      case "active-lists":
        content = (
          <KPIWidget
            title="Listas Activas"
            value={activeLists.toString()}
            subtitle={`${listsData.length} listas totales`}
            icon={BarChart3}
            color="text-orange-600"
            bgColor="bg-orange-100"
            chartData={generateChartData(24, "up")}
            chartColor="#ea580c"
          />
        );
        break;
      case "available-agents":
        content = (
          <StatsWidget
            title="Agentes Disponibles"
            value="42"
            change="+5"
            icon={Users}
            color="text-cyan-600"
            bgColor="bg-cyan-100"
            trend="up"
            chartData={generateChartData(20, "up")}
            chartColor="#0891b2"
          />
        );
        break;
      case "average-time":
        content = (
          <StatsWidget
            title="Tiempo Promedio"
            value="4:32"
            change="-0:15"
            icon={Clock}
            color="text-indigo-600"
            bgColor="bg-indigo-100"
            trend="down"
            chartData={generateChartData(20, "down")}
            chartColor="#4f46e5"
          />
        );
        break;
      case "success-rate":
        content = (
          <StatsWidget
            title="Tasa de Éxito"
            value="66.5%"
            change="+2.3%"
            icon={TrendingUp}
            color="text-emerald-600"
            bgColor="bg-emerald-100"
            trend="up"
            chartData={generateChartData(20, "up")}
            chartColor="#059669"
          />
        );
        break;
      case "total-calls":
        content = (
          <StatsWidget
            title="Llamadas Totales"
            value="12,453"
            change="+12.5%"
            icon={Phone}
            color="text-rose-600"
            bgColor="bg-rose-100"
            trend="up"
            chartData={generateChartData(20, "up")}
            chartColor="#e11d48"
          />
        );
        break;
      case "lists-progress":
        content = <ListsWidget lists={listsData} />;
        break;
      case "activity-realtime":
        content = (
          <ActivityWidget
            currentCalls={currentCalls}
            dialingLevel={dialingLevel}
            callsPerHour={callsPerHour}
            expectedCallsPerHour={expectedCallsPerHour}
          />
        );
        break;
      default:
        content = (
          <div className="h-full flex items-center justify-center bg-slate-100 rounded-lg border-2 border-dashed border-slate-300">
            <p className="text-slate-500">Widget: {widget.name}</p>
          </div>
        );
    }

    // Solo agregar menú contextual si está en modo edición
    if (isEditMode) {
      return (
        <ContextMenu items={getWidgetMenuItems(widgetId)}>
          <div className="h-full w-full relative group">
            {content}
          </div>
        </ContextMenu>
      );
    }

    return (
      <div className="h-full w-full relative group">
        {content}
      </div>
    );
  };

  const enabledWidgets = widgets.filter((w) => w.enabled);

  return (
    <ContextMenu items={dashboardMenuItems}>
      <div className="flex flex-col h-full">
        {/* Header - Static */}
        <div className="flex items-center justify-between flex-shrink-0 mb-6">
          <div className="flex items-center gap-4">
            <div>
              <h1 className="text-slate-900 mb-2">Dashboard</h1>
              <p className="text-slate-600">
                Resumen general de las operaciones del call center
                {isEditMode && (
                  <span className="ml-2 text-blue-600">
                    • Modo edición activo (clic derecho para opciones)
                  </span>
                )}
              </p>
            </div>
          </div>
          <div className="flex-shrink-0">
            <UserGreeting username={username} />
          </div>
        </div>

      {/* Info de modo edición */}
      {isEditMode && (
        <div className="flex-shrink-0 mb-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Edit3 className="w-5 h-5 text-blue-600" />
            </div>
            <div className="flex-1">
              <p className="text-blue-900">
                Modo de edición activado
              </p>
              <p className="text-blue-600 text-sm">
                Arrastra los widgets para reorganizar, redimensiona desde las esquinas, 
                o usa clic derecho sobre cualquier widget para más opciones
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Grid de Widgets - Scrollable Area */}
      <div className="flex-1 overflow-auto min-h-0">
        <div className="pb-6">
          <ResponsiveGridLayout
            className="layout"
            layouts={layouts}
            breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
            cols={{ lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 }}
            rowHeight={80}
            onLayoutChange={handleLayoutChange}
            isDraggable={isEditMode}
            isResizable={isEditMode}
            draggableHandle={isEditMode ? undefined : ".no-drag"}
            margin={[16, 16]}
            containerPadding={[0, 0]}
          >
            {layouts.lg.map((item) => (
              <div key={item.i} className="widget-container">
                {renderWidget(item.i)}
              </div>
            ))}
          </ResponsiveGridLayout>
        </div>
      </div>

      {/* Marketplace Modal */}
      <WidgetMarketplace
        open={marketplaceOpen}
        onOpenChange={setMarketplaceOpen}
        availableWidgets={updatedWidgets}
        onInstallWidget={handleInstallWidget}
        onUninstallWidget={handleUninstallWidget}
      />
      </div>
    </ContextMenu>
  );
}
