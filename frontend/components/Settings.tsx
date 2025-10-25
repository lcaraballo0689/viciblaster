import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Switch } from './ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Separator } from './ui/separator';
import { Alert, AlertDescription } from './ui/alert';
import { toast } from 'sonner';
import { ENV } from '../config/env';
import {
  Server,
  Globe,
  Bell,
  Palette,
  RefreshCw,
  Save,
  AlertCircle,
  CheckCircle2,
  Database,
  Wifi,
} from 'lucide-react';
import { UserGreeting } from './UserGreeting';

interface SystemSettings {
  // Backend Configuration
  apiUrl: string;
  socketUrl: string;
  
  // Vicidial Configuration
  vicidialUrl: string;
  vicidialUser: string;
  vicidialPass: string;
  
  // Dashboard Settings
  autoRefreshInterval: number;
  enableAutoRefresh: boolean;
  enableNotifications: boolean;
  
  // Display Settings
  itemsPerPage: number;
  dateFormat: string;
  timeZone: string;
  
  // Advanced Settings
  requestTimeout: number;
  maxRetries: number;
  enableDebugMode: boolean;
}

const defaultSettings: SystemSettings = {
  apiUrl: ENV.API_URL,
  socketUrl: ENV.SOCKET_URL,
  vicidialUrl: '',
  vicidialUser: '',
  vicidialPass: '',
  autoRefreshInterval: 5000,
  enableAutoRefresh: true,
  enableNotifications: true,
  itemsPerPage: 20,
  dateFormat: 'YYYY-MM-DD',
  timeZone: 'America/Mexico_City',
  requestTimeout: 30000,
  maxRetries: 3,
  enableDebugMode: false,
};

interface SettingsProps {
  username: string;
}

export function Settings({ username }: SettingsProps) {
  const [settings, setSettings] = useState<SystemSettings>(defaultSettings);
  const [isSaving, setIsSaving] = useState(false);
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [hasChanges, setHasChanges] = useState(false);

  // Load settings from localStorage on mount
  useEffect(() => {
    const savedSettings = localStorage.getItem('systemSettings');
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        setSettings({ ...defaultSettings, ...parsed });
      } catch (error) {
        console.error('Error loading settings:', error);
      }
    }
  }, []);

  const handleChange = (key: keyof SystemSettings, value: any) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
    setHasChanges(true);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Save to localStorage
      localStorage.setItem('systemSettings', JSON.stringify(settings));
      
      // Update environment variables (for API and Socket URLs)
      if (typeof window !== 'undefined') {
        (window as any).VITE_API_URL = settings.apiUrl;
        (window as any).VITE_SOCKET_URL = settings.socketUrl;
      }
      
      toast.success('Configuración guardada exitosamente');
      setHasChanges(false);
    } catch (error) {
      toast.error('Error al guardar la configuración');
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleTestConnection = async () => {
    setIsTestingConnection(true);
    setConnectionStatus('idle');
    
    try {
      const response = await fetch(`${settings.apiUrl.replace('/api', '')}/health`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        setConnectionStatus('success');
        toast.success('Conexión exitosa con el backend');
      } else {
        setConnectionStatus('error');
        toast.error('Error al conectar con el backend');
      }
    } catch (error) {
      setConnectionStatus('error');
      toast.error('No se pudo conectar con el backend');
      console.error(error);
    } finally {
      setIsTestingConnection(false);
    }
  };

  const handleReset = () => {
    setSettings(defaultSettings);
    setHasChanges(true);
    toast.info('Configuración restablecida a valores por defecto');
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header - Static */}
      <div className="flex-shrink-0 mb-6">
        <div className="flex items-center justify-between gap-8">
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-slate-900 mb-2">Configuración del Sistema</h1>
                <p className="text-slate-600">
                  Administra las configuraciones generales del panel
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={handleReset}>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Restablecer
                </Button>
                <Button onClick={handleSave} disabled={isSaving || !hasChanges}>
                  <Save className="w-4 h-4 mr-2" />
                  {isSaving ? 'Guardando...' : 'Guardar Cambios'}
                </Button>
              </div>
            </div>
          </div>
          <div className="flex-shrink-0">
            <UserGreeting username={username} />
          </div>
        </div>
      </div>

      {hasChanges && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Tienes cambios sin guardar. No olvides guardar antes de salir.
          </AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="backend" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="backend">
            <Server className="w-4 h-4 mr-2" />
            Backend
          </TabsTrigger>
          <TabsTrigger value="vicidial">
            <Database className="w-4 h-4 mr-2" />
            Vicidial
          </TabsTrigger>
          <TabsTrigger value="dashboard">
            <Globe className="w-4 h-4 mr-2" />
            Dashboard
          </TabsTrigger>
          <TabsTrigger value="advanced">
            <Palette className="w-4 h-4 mr-2" />
            Avanzado
          </TabsTrigger>
        </TabsList>

        {/* Backend Configuration */}
        <TabsContent value="backend" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Server className="w-5 h-5" />
                Configuración del Backend
              </CardTitle>
              <CardDescription>
                Configura la conexión con el servidor backend de la aplicación
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="apiUrl">URL del API</Label>
                <Input
                  id="apiUrl"
                  type="url"
                  placeholder="http://localhost:3001/api"
                  value={settings.apiUrl}
                  onChange={(e) => handleChange('apiUrl', e.target.value)}
                />
                <p className="text-xs text-slate-500">
                  URL base para las peticiones HTTP REST
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="socketUrl">URL de WebSocket</Label>
                <Input
                  id="socketUrl"
                  type="url"
                  placeholder="http://localhost:3001"
                  value={settings.socketUrl}
                  onChange={(e) => handleChange('socketUrl', e.target.value)}
                />
                <p className="text-xs text-slate-500">
                  URL para la conexión Socket.IO (sin /api)
                </p>
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm">Estado de Conexión</p>
                  <p className="text-xs text-slate-500">
                    Prueba la conexión con el backend
                  </p>
                </div>
                <Button
                  variant="outline"
                  onClick={handleTestConnection}
                  disabled={isTestingConnection}
                >
                  <Wifi className="w-4 h-4 mr-2" />
                  {isTestingConnection ? 'Probando...' : 'Probar Conexión'}
                </Button>
              </div>

              {connectionStatus !== 'idle' && (
                <Alert variant={connectionStatus === 'success' ? 'default' : 'destructive'}>
                  {connectionStatus === 'success' ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <AlertCircle className="h-4 w-4" />
                  )}
                  <AlertDescription>
                    {connectionStatus === 'success'
                      ? 'Conexión exitosa con el servidor backend'
                      : 'No se pudo establecer conexión con el servidor backend'}
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Vicidial Configuration */}
        <TabsContent value="vicidial" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="w-5 h-5" />
                Configuración de Vicidial
              </CardTitle>
              <CardDescription>
                Credenciales y configuración para la API de Vicidial
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Estas credenciales se envían al backend. Asegúrate de que el servidor backend esté configurado correctamente.
                </AlertDescription>
              </Alert>

              <div className="space-y-2">
                <Label htmlFor="vicidialUrl">URL de Vicidial API</Label>
                <Input
                  id="vicidialUrl"
                  type="url"
                  placeholder="http://your-server/vicidial/non_agent_api.php"
                  value={settings.vicidialUrl}
                  onChange={(e) => handleChange('vicidialUrl', e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="vicidialUser">Usuario API</Label>
                <Input
                  id="vicidialUser"
                  type="text"
                  placeholder="6666"
                  value={settings.vicidialUser}
                  onChange={(e) => handleChange('vicidialUser', e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="vicidialPass">Contraseña API</Label>
                <Input
                  id="vicidialPass"
                  type="password"
                  placeholder="••••••••"
                  value={settings.vicidialPass}
                  onChange={(e) => handleChange('vicidialPass', e.target.value)}
                />
                <p className="text-xs text-slate-500">
                  Esta contraseña se guarda localmente y no se envía directamente desde el frontend
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Dashboard Settings */}
        <TabsContent value="dashboard" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="w-5 h-5" />
                Configuración del Dashboard
              </CardTitle>
              <CardDescription>
                Personaliza la experiencia del dashboard
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Actualización Automática</Label>
                  <p className="text-xs text-slate-500">
                    Actualiza los datos del dashboard automáticamente
                  </p>
                </div>
                <Switch
                  checked={settings.enableAutoRefresh}
                  onCheckedChange={(checked) => handleChange('enableAutoRefresh', checked)}
                />
              </div>

              {settings.enableAutoRefresh && (
                <div className="space-y-2">
                  <Label htmlFor="autoRefreshInterval">
                    Intervalo de Actualización (ms)
                  </Label>
                  <Input
                    id="autoRefreshInterval"
                    type="number"
                    min="1000"
                    step="1000"
                    value={settings.autoRefreshInterval}
                    onChange={(e) =>
                      handleChange('autoRefreshInterval', parseInt(e.target.value))
                    }
                  />
                  <p className="text-xs text-slate-500">
                    Cada {(settings.autoRefreshInterval / 1000).toFixed(0)} segundos
                  </p>
                </div>
              )}

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Notificaciones</Label>
                  <p className="text-xs text-slate-500">
                    Recibe notificaciones de eventos importantes
                  </p>
                </div>
                <Switch
                  checked={settings.enableNotifications}
                  onCheckedChange={(checked) => handleChange('enableNotifications', checked)}
                />
              </div>

              <Separator />

              <div className="space-y-2">
                <Label htmlFor="itemsPerPage">Elementos por Página</Label>
                <Input
                  id="itemsPerPage"
                  type="number"
                  min="10"
                  max="100"
                  step="10"
                  value={settings.itemsPerPage}
                  onChange={(e) => handleChange('itemsPerPage', parseInt(e.target.value))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="dateFormat">Formato de Fecha</Label>
                <Input
                  id="dateFormat"
                  type="text"
                  placeholder="YYYY-MM-DD"
                  value={settings.dateFormat}
                  onChange={(e) => handleChange('dateFormat', e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="timeZone">Zona Horaria</Label>
                <Input
                  id="timeZone"
                  type="text"
                  placeholder="America/Mexico_City"
                  value={settings.timeZone}
                  onChange={(e) => handleChange('timeZone', e.target.value)}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Advanced Settings */}
        <TabsContent value="advanced" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="w-5 h-5" />
                Configuración Avanzada
              </CardTitle>
              <CardDescription>
                Configuraciones técnicas y de depuración
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Modifica estas opciones solo si sabes lo que estás haciendo
                </AlertDescription>
              </Alert>

              <div className="space-y-2">
                <Label htmlFor="requestTimeout">Timeout de Peticiones (ms)</Label>
                <Input
                  id="requestTimeout"
                  type="number"
                  min="5000"
                  max="120000"
                  step="5000"
                  value={settings.requestTimeout}
                  onChange={(e) => handleChange('requestTimeout', parseInt(e.target.value))}
                />
                <p className="text-xs text-slate-500">
                  Tiempo máximo de espera para peticiones HTTP
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="maxRetries">Máximo de Reintentos</Label>
                <Input
                  id="maxRetries"
                  type="number"
                  min="0"
                  max="10"
                  value={settings.maxRetries}
                  onChange={(e) => handleChange('maxRetries', parseInt(e.target.value))}
                />
                <p className="text-xs text-slate-500">
                  Número de reintentos en caso de fallo de conexión
                </p>
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Modo Debug</Label>
                  <p className="text-xs text-slate-500">
                    Muestra información detallada en la consola
                  </p>
                </div>
                <Switch
                  checked={settings.enableDebugMode}
                  onCheckedChange={(checked) => handleChange('enableDebugMode', checked)}
                />
              </div>

              {settings.enableDebugMode && (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    El modo debug está activado. Revisa la consola del navegador para ver información detallada.
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Información del Sistema</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Versión:</span>
                <span className="text-slate-900">1.0.0</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Build:</span>
                <span className="text-slate-900">{new Date().toISOString().split('T')[0]}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Navegador:</span>
                <span className="text-slate-900">{navigator.userAgent.split(' ').slice(-1)[0]}</span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
