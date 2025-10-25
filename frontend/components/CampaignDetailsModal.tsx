import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Separator } from './ui/separator';
import { ScrollArea } from './ui/scroll-area';
import { Input } from './ui/input';
import { Label } from './ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import {
  Phone,
  Users,
  TrendingUp,
  Clock,
  BarChart3,
  Upload,
  List,
  Settings,
  Activity,
  Target,
  PhoneCall,
  CheckCircle2,
  XCircle,
  Pause,
  Download,
  Search,
  Filter,
  PhoneOff,
} from 'lucide-react';
import { UploadWizardContent } from './UploadWizardContent';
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

interface CampaignDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  campaign: Campaign;
}

interface LeadData {
  id: string;
  phone: string;
  name: string;
  status: 'contacted' | 'no-answer' | 'busy' | 'failed' | 'scheduled' | 'pending';
  callResult: string;
  attempts: number;
  lastCall: string;
  duration: string;
  agent: string;
  list: string;
}

// Mock data para leads
const mockLeads: LeadData[] = [
  {
    id: '1',
    phone: '+57 300 123 4567',
    name: 'Carlos Rodríguez',
    status: 'contacted',
    callResult: 'Venta exitosa',
    attempts: 2,
    lastCall: '2025-10-24 10:30',
    duration: '5:23',
    agent: 'Ana García',
    list: 'Lista General 2025',
  },
  {
    id: '2',
    phone: '+57 310 987 6543',
    name: 'María López',
    status: 'no-answer',
    callResult: 'Sin respuesta',
    attempts: 3,
    lastCall: '2025-10-24 09:15',
    duration: '0:00',
    agent: 'Pedro Martínez',
    list: 'Lista General 2025',
  },
  {
    id: '3',
    phone: '+57 320 555 1234',
    name: 'Juan Pérez',
    status: 'contacted',
    callResult: 'Callback programado',
    attempts: 1,
    lastCall: '2025-10-24 11:45',
    duration: '3:12',
    agent: 'Ana García',
    list: 'Leads Calificados',
  },
  {
    id: '4',
    phone: '+57 315 444 9876',
    name: 'Laura Torres',
    status: 'busy',
    callResult: 'Ocupado',
    attempts: 2,
    lastCall: '2025-10-24 08:20',
    duration: '0:00',
    agent: 'Carlos Ruiz',
    list: 'Lista General 2025',
  },
  {
    id: '5',
    phone: '+57 301 222 3333',
    name: 'Diego Ramírez',
    status: 'contacted',
    callResult: 'No interesado',
    attempts: 1,
    lastCall: '2025-10-24 10:05',
    duration: '2:45',
    agent: 'Pedro Martínez',
    list: 'Leads Calificados',
  },
  {
    id: '6',
    phone: '+57 318 777 8888',
    name: 'Sofia Mendoza',
    status: 'scheduled',
    callResult: 'Agendado',
    attempts: 0,
    lastCall: '-',
    duration: '-',
    agent: '-',
    list: 'Prospectos Octubre',
  },
  {
    id: '7',
    phone: '+57 302 111 2222',
    name: 'Roberto Silva',
    status: 'failed',
    callResult: 'Número inválido',
    attempts: 3,
    lastCall: '2025-10-24 07:30',
    duration: '0:00',
    agent: 'Ana García',
    list: 'Lista General 2025',
  },
  {
    id: '8',
    phone: '+57 319 666 5555',
    name: 'Patricia Gómez',
    status: 'pending',
    callResult: 'Pendiente',
    attempts: 0,
    lastCall: '-',
    duration: '-',
    agent: '-',
    list: 'Prospectos Octubre',
  },
];

export function CampaignDetailsModal({ isOpen, onClose, campaign }: CampaignDetailsModalProps) {
  const [activeTab, setActiveTab] = useState('overview');
  
  // Report filters state
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [listFilter, setListFilter] = useState('all');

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

  const progressPercentage = (campaign.contactedLeads / campaign.totalLeads) * 100;

  // Mock data para listas
  const mockLists = [
    { id: 1, name: 'Lista Principal', leads: 5000, active: true },
    { id: 2, name: 'Leads Prioritarios', leads: 1200, active: true },
    { id: 3, name: 'Recontactos', leads: 800, active: false },
  ];

  // Filter leads for reports
  const filteredLeads = mockLeads.filter((lead) => {
    const matchesSearch =
      lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.phone.includes(searchTerm);
    const matchesStatus = statusFilter === 'all' || lead.status === statusFilter;
    const matchesList = listFilter === 'all' || lead.list === listFilter;

    return matchesSearch && matchesStatus && matchesList;
  });

  const getLeadStatusColor = (status: string) => {
    switch (status) {
      case 'contacted':
        return 'bg-green-500';
      case 'no-answer':
        return 'bg-yellow-500';
      case 'busy':
        return 'bg-orange-500';
      case 'failed':
        return 'bg-red-500';
      case 'scheduled':
        return 'bg-blue-500';
      case 'pending':
        return 'bg-slate-400';
      default:
        return 'bg-slate-400';
    }
  };

  const getLeadStatusText = (status: string) => {
    switch (status) {
      case 'contacted':
        return 'Contactado';
      case 'no-answer':
        return 'Sin respuesta';
      case 'busy':
        return 'Ocupado';
      case 'failed':
        return 'Fallido';
      case 'scheduled':
        return 'Agendado';
      case 'pending':
        return 'Pendiente';
      default:
        return status;
    }
  };

  const stats = {
    total: mockLeads.length,
    contacted: mockLeads.filter((l) => l.status === 'contacted').length,
    pending: mockLeads.filter((l) => l.status === 'pending').length,
    failed: mockLeads.filter((l) => l.status === 'failed').length,
    scheduled: mockLeads.filter((l) => l.status === 'scheduled').length,
  };

  const handleDownloadReport = () => {
    const headers = [
      'ID',
      'Teléfono',
      'Nombre',
      'Estado',
      'Resultado',
      'Intentos',
      'Última Llamada',
      'Duración',
      'Agente',
      'Lista',
    ];

    const rows = filteredLeads.map((lead) => [
      lead.id,
      lead.phone,
      lead.name,
      getLeadStatusText(lead.status),
      lead.callResult,
      lead.attempts.toString(),
      lead.lastCall,
      lead.duration,
      lead.agent,
      lead.list,
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reporte_${campaign.name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);

    toast.success(`Reporte descargado: ${filteredLeads.length} registros`);
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setListFilter('all');
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-[96vw] w-[96vw] max-h-[96vh] h-[96vh] p-0">
          {/* Header fijo */}
          <DialogHeader className="px-6 pt-6 pb-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <DialogTitle className="text-2xl">{campaign.name}</DialogTitle>
                <DialogDescription className="flex items-center gap-2 mt-2">
                  <Phone className="w-4 h-4" />
                  {campaign.dialingMethod}
                </DialogDescription>
              </div>
              <Badge className={`${getStatusColor(campaign.status)} text-white`}>
                {getStatusText(campaign.status)}
              </Badge>
            </div>
          </DialogHeader>

          <Separator />

          {/* Tabs con scroll */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1">
            <div className="px-6">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="overview" className="gap-2">
                  <Activity className="w-4 h-4" />
                  Resumen
                </TabsTrigger>
                <TabsTrigger value="reports" className="gap-2">
                  <BarChart3 className="w-4 h-4" />
                  Reportes
                </TabsTrigger>
                <TabsTrigger value="upload" className="gap-2">
                  <Upload className="w-4 h-4" />
                  Cargar Leads
                </TabsTrigger>
                <TabsTrigger value="lists" className="gap-2">
                  <List className="w-4 h-4" />
                  Listas
                </TabsTrigger>
                <TabsTrigger value="settings" className="gap-2">
                  <Settings className="w-4 h-4" />
                  Configuración
                </TabsTrigger>
              </TabsList>
            </div>

            {/* Contenido con scroll */}
            <ScrollArea className="h-[calc(96vh-200px)]">
              <div className="px-6 pb-6">
                {/* Tab: Resumen */}
                <TabsContent value="overview" className="mt-4 space-y-4">
                  {/* Métricas principales */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card>
                      <CardHeader className="pb-3">
                        <CardDescription>Total de Leads</CardDescription>
                        <CardTitle className="text-3xl">{campaign.totalLeads.toLocaleString()}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center gap-2 text-green-600">
                          <Target className="w-4 h-4" />
                          <span>100% del objetivo</span>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader className="pb-3">
                        <CardDescription>Contactados</CardDescription>
                        <CardTitle className="text-3xl">{campaign.contactedLeads.toLocaleString()}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center gap-2 text-blue-600">
                          <PhoneCall className="w-4 h-4" />
                          <span>{progressPercentage.toFixed(1)}% completado</span>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader className="pb-3">
                        <CardDescription>Tasa de Éxito</CardDescription>
                        <CardTitle className="text-3xl">{campaign.successRate}%</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center gap-2 text-green-600">
                          <TrendingUp className="w-4 h-4" />
                          <span>+2.3% vs ayer</span>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Progreso de contacto */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Progreso de Contacto</CardTitle>
                      <CardDescription>Estado actual de la campaña</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <div className="flex justify-between mb-2">
                          <span className="text-slate-600">Leads procesados</span>
                          <span className="text-slate-900">
                            {campaign.contactedLeads} / {campaign.totalLeads}
                          </span>
                        </div>
                        <Progress value={progressPercentage} className="h-3" />
                      </div>

                      <div className="grid grid-cols-3 gap-4 pt-4">
                        <div className="flex items-center gap-3">
                          <div className="p-3 bg-green-100 rounded-lg">
                            <CheckCircle2 className="w-5 h-5 text-green-600" />
                          </div>
                          <div>
                            <p className="text-slate-500">Exitosos</p>
                            <p className="text-slate-900">2,450</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="p-3 bg-red-100 rounded-lg">
                            <XCircle className="w-5 h-5 text-red-600" />
                          </div>
                          <div>
                            <p className="text-slate-500">No Contactados</p>
                            <p className="text-slate-900">1,250</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="p-3 bg-yellow-100 rounded-lg">
                            <Pause className="w-5 h-5 text-yellow-600" />
                          </div>
                          <div>
                            <p className="text-slate-500">Pendientes</p>
                            <p className="text-slate-900">{campaign.totalLeads - campaign.contactedLeads}</p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Agentes activos */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Agentes Activos</CardTitle>
                      <CardDescription>Personal asignado a esta campaña</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-3">
                        <div className="p-3 bg-blue-100 rounded-lg">
                          <Users className="w-6 h-6 text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <p className="text-2xl text-slate-900">{campaign.activeAgents}</p>
                          <p className="text-slate-500">Agentes en línea</p>
                        </div>
                        <Button variant="outline">Ver Agentes</Button>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Tab: Reportes */}
                <TabsContent value="reports" className="mt-4 space-y-4">
                  {/* Stats Cards */}
                  <div className="grid grid-cols-5 gap-3">
                    <Card>
                      <CardContent className="p-3">
                        <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4 text-blue-600" />
                          <div>
                            <p className="text-slate-500 text-xs">Total</p>
                            <p className="text-slate-900">{stats.total}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="p-3">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-green-600" />
                          <div>
                            <p className="text-slate-500 text-xs">Contactados</p>
                            <p className="text-slate-900">{stats.contacted}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="p-3">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-slate-600" />
                          <div>
                            <p className="text-slate-500 text-xs">Pendientes</p>
                            <p className="text-slate-900">{stats.pending}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="p-3">
                        <div className="flex items-center gap-2">
                          <TrendingUp className="w-4 h-4 text-blue-600" />
                          <div>
                            <p className="text-slate-500 text-xs">Agendados</p>
                            <p className="text-slate-900">{stats.scheduled}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="p-3">
                        <div className="flex items-center gap-2">
                          <PhoneOff className="w-4 h-4 text-red-600" />
                          <div>
                            <p className="text-slate-500 text-xs">Fallidos</p>
                            <p className="text-slate-900">{stats.failed}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Filters */}
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-end gap-3">
                        <div className="flex-1">
                          <Label htmlFor="search" className="mb-1.5 block">Buscar</Label>
                          <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <Input
                              id="search"
                              placeholder="Nombre o teléfono..."
                              value={searchTerm}
                              onChange={(e) => setSearchTerm(e.target.value)}
                              className="pl-9"
                            />
                          </div>
                        </div>

                        <div className="w-48">
                          <Label htmlFor="statusFilter" className="mb-1.5 block">Estado</Label>
                          <Select value={statusFilter} onValueChange={setStatusFilter}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">Todos</SelectItem>
                              <SelectItem value="contacted">Contactado</SelectItem>
                              <SelectItem value="no-answer">Sin respuesta</SelectItem>
                              <SelectItem value="busy">Ocupado</SelectItem>
                              <SelectItem value="failed">Fallido</SelectItem>
                              <SelectItem value="scheduled">Agendado</SelectItem>
                              <SelectItem value="pending">Pendiente</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="w-48">
                          <Label htmlFor="listFilter" className="mb-1.5 block">Lista</Label>
                          <Select value={listFilter} onValueChange={setListFilter}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">Todas</SelectItem>
                              <SelectItem value="Lista General 2025">Lista General 2025</SelectItem>
                              <SelectItem value="Leads Calificados">Leads Calificados</SelectItem>
                              <SelectItem value="Prospectos Octubre">Prospectos Octubre</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <Button variant="outline" onClick={handleClearFilters} className="gap-2">
                          <Filter className="w-4 h-4" />
                          Limpiar
                        </Button>

                        <Button onClick={handleDownloadReport} className="gap-2">
                          <Download className="w-4 h-4" />
                          Descargar
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Table */}
                  <Card>
                    <CardContent className="p-0">
                      <div className="max-h-[400px] overflow-auto">
                        <Table>
                          <TableHeader className="sticky top-0 bg-white z-10">
                            <TableRow>
                              <TableHead>Teléfono</TableHead>
                              <TableHead>Nombre</TableHead>
                              <TableHead>Estado</TableHead>
                              <TableHead>Resultado</TableHead>
                              <TableHead>Intentos</TableHead>
                              <TableHead>Última Llamada</TableHead>
                              <TableHead>Duración</TableHead>
                              <TableHead>Agente</TableHead>
                              <TableHead>Lista</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {filteredLeads.length === 0 ? (
                              <TableRow>
                                <TableCell colSpan={9} className="text-center py-8 text-slate-500">
                                  No se encontraron registros con los filtros aplicados
                                </TableCell>
                              </TableRow>
                            ) : (
                              filteredLeads.map((lead) => (
                                <TableRow key={lead.id}>
                                  <TableCell className="font-mono">{lead.phone}</TableCell>
                                  <TableCell>{lead.name}</TableCell>
                                  <TableCell>
                                    <Badge className={`${getLeadStatusColor(lead.status)} text-white`}>
                                      {getLeadStatusText(lead.status)}
                                    </Badge>
                                  </TableCell>
                                  <TableCell>{lead.callResult}</TableCell>
                                  <TableCell>{lead.attempts}</TableCell>
                                  <TableCell>{lead.lastCall}</TableCell>
                                  <TableCell>{lead.duration}</TableCell>
                                  <TableCell>{lead.agent}</TableCell>
                                  <TableCell className="text-slate-600">{lead.list}</TableCell>
                                </TableRow>
                              ))
                            )}
                          </TableBody>
                        </Table>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Footer Info */}
                  <div className="flex items-center justify-between">
                    <p className="text-slate-600">
                      Mostrando {filteredLeads.length} de {mockLeads.length} registros
                    </p>
                  </div>
                </TabsContent>

                {/* Tab: Cargar Leads */}
                <TabsContent value="upload" className="mt-4">
                  <Card>
                    <CardContent className="p-6">
                      <UploadWizardContent campaignName={campaign.name} />
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Tab: Listas */}
                <TabsContent value="lists" className="mt-4">
                  <Card>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle>Listas de Leads</CardTitle>
                          <CardDescription>Administra las listas asociadas a esta campaña</CardDescription>
                        </div>
                        <Button className="gap-2">
                          <List className="w-4 h-4" />
                          Nueva Lista
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {mockLists.map((list) => (
                          <div
                            key={list.id}
                            className="flex items-center justify-between p-4 border rounded-lg hover:bg-slate-50 transition-colors"
                          >
                            <div className="flex items-center gap-4">
                              <div className="p-3 bg-purple-100 rounded-lg">
                                <List className="w-5 h-5 text-purple-600" />
                              </div>
                              <div>
                                <h4 className="text-slate-900">{list.name}</h4>
                                <p className="text-slate-500">
                                  {list.leads.toLocaleString()} leads
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <Badge variant={list.active ? 'default' : 'secondary'}>
                                {list.active ? 'Activa' : 'Inactiva'}
                              </Badge>
                              <Button variant="outline" size="sm">
                                Ver Detalles
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Tab: Configuración */}
                <TabsContent value="settings" className="mt-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Configuración de Campaña</CardTitle>
                      <CardDescription>Ajusta los parámetros de marcación y comportamiento</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div>
                        <h4 className="text-slate-900 mb-3">Método de Marcación</h4>
                        <div className="p-4 bg-slate-50 rounded-lg border">
                          <p className="text-slate-900">{campaign.dialingMethod}</p>
                          <p className="text-slate-500 mt-1">Modo de marcado actual</p>
                        </div>
                      </div>

                      <Separator />

                      <div>
                        <h4 className="text-slate-900 mb-3">Horarios de Operación</h4>
                        <div className="p-4 bg-slate-50 rounded-lg border">
                          <p className="text-slate-900">Lunes a Viernes: 9:00 AM - 6:00 PM</p>
                          <p className="text-slate-500 mt-1">Zona horaria: GMT-5</p>
                        </div>
                      </div>

                      <Separator />

                      <div>
                        <h4 className="text-slate-900 mb-3">Opciones Avanzadas</h4>
                        <div className="space-y-2">
                          <Button variant="outline" className="w-full justify-start gap-2">
                            <Settings className="w-4 h-4" />
                            Configurar Pausa Automática
                          </Button>
                          <Button variant="outline" className="w-full justify-start gap-2">
                            <Phone className="w-4 h-4" />
                            Ajustar Ratio de Marcado
                          </Button>
                          <Button variant="outline" className="w-full justify-start gap-2">
                            <Clock className="w-4 h-4" />
                            Configurar Reintentos
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </div>
            </ScrollArea>
          </Tabs>
        </DialogContent>
      </Dialog>
  );
}
