import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Button } from './ui/button';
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
import { Badge } from './ui/badge';
import { Card, CardContent } from './ui/card';
import {
  Download,
  Search,
  Filter,
  TrendingUp,
  Phone,
  CheckCircle2,
  XCircle,
  Clock,
  PhoneOff,
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface ProgressReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  campaignName: string;
  renderTrigger?: (onClick: () => void) => React.ReactNode;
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

export function ProgressReportModal({
  isOpen,
  onClose,
  campaignName,
  renderTrigger,
}: ProgressReportModalProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [listFilter, setListFilter] = useState('all');

  const effectiveOpen = renderTrigger ? internalOpen : isOpen;
  const handleClose = () => {
    if (renderTrigger) {
      setInternalOpen(false);
    } else {
      onClose();
    }
  };

  const filteredLeads = mockLeads.filter((lead) => {
    const matchesSearch =
      lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.phone.includes(searchTerm);
    const matchesStatus = statusFilter === 'all' || lead.status === statusFilter;
    const matchesList = listFilter === 'all' || lead.list === listFilter;

    return matchesSearch && matchesStatus && matchesList;
  });

  const getStatusColor = (status: string) => {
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

  const getStatusText = (status: string) => {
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
    // Crear CSV con los datos filtrados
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
      getStatusText(lead.status),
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
    a.download = `reporte_${campaignName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`;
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
    <>
      {renderTrigger && renderTrigger(() => setInternalOpen(true))}
      <Dialog open={effectiveOpen} onOpenChange={handleClose}>
        <DialogContent className="!max-w-[90vw] w-[90vw] max-h-[90vh] overflow-hidden flex flex-col p-6">
        <DialogHeader>
          <DialogTitle>Reporte de Avance - {campaignName}</DialogTitle>
          <DialogDescription>
            Visualiza el progreso y resultados de las llamadas de tu campaña
          </DialogDescription>
        </DialogHeader>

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
        <div className="flex items-end gap-3 py-3 border-y">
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

        {/* Table */}
        <div className="flex-1 overflow-auto border rounded-lg">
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
                      <Badge className={`${getStatusColor(lead.status)} text-white`}>
                        {getStatusText(lead.status)}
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

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t">
          <p className="text-slate-600">
            Mostrando {filteredLeads.length} de {mockLeads.length} registros
          </p>
          <Button variant="outline" onClick={onClose}>
            Cerrar
          </Button>
        </div>
      </DialogContent>
      </Dialog>
    </>
  );
}
