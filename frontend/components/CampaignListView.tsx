import { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { 
  MoreHorizontal, 
  Eye,
  Play,
  Pause,
  Edit,
  Copy,
  Settings,
  BarChart3,
  Download,
  Upload,
  Archive,
  Trash2,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from './ui/dropdown-menu';
import { CampaignDetailsModal } from './CampaignDetailsModal';
import { ContextMenu } from './ContextMenu';
import { toast } from 'sonner@2.0.3';

interface Campaign {
  id: string;
  name: string;
  status: 'active' | 'paused' | 'inactive';
  totalLeads: number;
  contactedLeads: number;
  successRate: number;
  dialingMethod: string;
  activeAgents: number;
  lastActivity: string;
}

interface CampaignListViewProps {
  campaigns: Campaign[];
}

export function CampaignListView({ campaigns }: CampaignListViewProps) {
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-500';
      case 'paused':
        return 'bg-yellow-500';
      case 'inactive':
        return 'bg-slate-400';
      default:
        return 'bg-slate-400';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active':
        return 'Activa';
      case 'paused':
        return 'Pausada';
      case 'inactive':
        return 'Inactiva';
      default:
        return status;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 60) return `Hace ${diffMins} min`;
    if (diffMins < 1440) return `Hace ${Math.floor(diffMins / 60)} hrs`;
    return `Hace ${Math.floor(diffMins / 1440)} días`;
  };

  const handleOpenDetails = (campaign: Campaign, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setSelectedCampaign(campaign);
    setIsDetailsOpen(true);
  };

  // Función para crear menú contextual por campaña
  const getCampaignMenuItems = (campaign: Campaign) => [
    {
      label: "Ver Detalles",
      icon: <Eye className="w-4 h-4" />,
      action: () => {
        setSelectedCampaign(campaign);
        setIsDetailsOpen(true);
      },
    },
    {
      label: campaign.status === "active" ? "Pausar Campaña" : "Reanudar Campaña",
      icon: campaign.status === "active" ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />,
      action: () => {
        const action = campaign.status === "active" ? "pausada" : "reanudada";
        toast.success(`Campaña ${action}: ${campaign.name}`);
      },
      separator: true,
    },
    {
      label: "Editar Campaña",
      icon: <Edit className="w-4 h-4" />,
      action: () => {
        toast.info(`Editando: ${campaign.name}`);
      },
    },
    {
      label: "Duplicar Campaña",
      icon: <Copy className="w-4 h-4" />,
      action: () => {
        toast.success(`Campaña duplicada: ${campaign.name} (copia)`);
      },
    },
    {
      label: "Configuración",
      icon: <Settings className="w-4 h-4" />,
      action: () => {
        toast.info(`Configurando: ${campaign.name}`);
      },
      separator: true,
    },
    {
      label: "Ver Reportes",
      icon: <BarChart3 className="w-4 h-4" />,
      action: () => {
        toast.info(`Abriendo reportes de: ${campaign.name}`);
      },
    },
    {
      label: "Exportar Datos",
      icon: <Download className="w-4 h-4" />,
      action: () => {
        toast.success(`Exportando datos de: ${campaign.name}`);
      },
    },
    {
      label: "Importar Leads",
      icon: <Upload className="w-4 h-4" />,
      action: () => {
        toast.info(`Importando leads a: ${campaign.name}`);
      },
      separator: true,
    },
    {
      label: "Archivar",
      icon: <Archive className="w-4 h-4" />,
      action: () => {
        toast.success(`Campaña archivada: ${campaign.name}`);
      },
    },
    {
      label: "Eliminar",
      icon: <Trash2 className="w-4 h-4" />,
      action: () => {
        toast.error(`Campaña eliminada: ${campaign.name}`);
      },
      variant: "danger" as const,
    },
  ];

  return (
    <>
      <div className="bg-white rounded-lg border shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Campaña</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Progreso</TableHead>
              <TableHead>Agentes</TableHead>
              <TableHead>Tasa de Éxito</TableHead>
              <TableHead>Método</TableHead>
              <TableHead>Última Actividad</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {campaigns.map((campaign) => {
              const progressPercentage =
                (campaign.contactedLeads / campaign.totalLeads) * 100;

              return (
                <ContextMenu key={campaign.id} items={getCampaignMenuItems(campaign)}>
                  <TableRow 
                    className="cursor-pointer hover:bg-slate-50"
                    onClick={() => handleOpenDetails(campaign)}
                  >
                    <TableCell>
                      <div>
                        <div className="text-slate-900">{campaign.name}</div>
                        <div className="text-slate-500">ID: {campaign.id}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={`${getStatusColor(campaign.status)} text-white`}>
                        {getStatusText(campaign.status)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="w-32">
                        <div className="flex justify-between mb-1">
                          <span className="text-slate-600">
                            {campaign.contactedLeads} / {campaign.totalLeads}
                          </span>
                        </div>
                        <Progress value={progressPercentage} className="h-2" />
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-slate-900">{campaign.activeAgents}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-slate-900">{campaign.successRate}%</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-slate-700">{campaign.dialingMethod}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-slate-600">
                        {formatDate(campaign.lastActivity)}
                      </div>
                    </TableCell>
                  </TableRow>
                </ContextMenu>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {selectedCampaign && (
        <CampaignDetailsModal
          isOpen={isDetailsOpen}
          onClose={() => {
            setIsDetailsOpen(false);
            setSelectedCampaign(null);
          }}
          campaign={selectedCampaign}
        />
      )}
    </>
  );
}
