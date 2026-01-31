import { AdminHeader } from '@/components/admin/AdminHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  CheckCircle,
  AlertTriangle,
  Activity,
  Mail,
  Radio,
  Server,
  Clock,
  Users,
} from 'lucide-react';

interface SystemStatus {
  name: string;
  status: 'healthy' | 'busy' | 'warning' | 'error';
  description: string;
  icon: React.ElementType;
  metric?: string;
}

const systemStatuses: SystemStatus[] = [
  {
    name: 'Registration System',
    status: 'healthy',
    description: 'All registration endpoints responding normally',
    icon: Server,
    metric: '45ms avg response',
  },
  {
    name: 'Queue Activity',
    status: 'busy',
    description: 'Higher than normal queue traffic',
    icon: Users,
    metric: '2,847 in queue',
  },
  {
    name: 'Email Delivery',
    status: 'healthy',
    description: 'Email service operational',
    icon: Mail,
    metric: '99.2% delivery rate',
  },
  {
    name: 'WebSocket Connections',
    status: 'healthy',
    description: 'Real-time updates active',
    icon: Radio,
    metric: '1,234 active',
  },
];

const recentEvents = [
  { time: '2 min ago', event: 'Queue processing spike handled', type: 'info' },
  { time: '15 min ago', event: 'Email batch completed (1,250 sent)', type: 'success' },
  { time: '1 hour ago', event: 'System health check passed', type: 'success' },
  { time: '2 hours ago', event: 'Database backup completed', type: 'info' },
  { time: '3 hours ago', event: 'Peak traffic period ended', type: 'info' },
];

const statusConfig = {
  healthy: {
    color: 'bg-success/10 text-success border-success/20',
    icon: CheckCircle,
    label: 'OK',
  },
  busy: {
    color: 'bg-warning/10 text-warning border-warning/20',
    icon: Activity,
    label: 'Busy',
  },
  warning: {
    color: 'bg-copper/10 text-copper border-copper/20',
    icon: AlertTriangle,
    label: 'Warning',
  },
  error: {
    color: 'bg-destructive/10 text-destructive border-destructive/20',
    icon: AlertTriangle,
    label: 'Error',
  },
};

export default function AdminSystemPage() {
  const allHealthy = systemStatuses.every((s) => s.status === 'healthy' || s.status === 'busy');

  return (
    <div className="flex flex-col h-full">
      <AdminHeader title="System Status" subtitle="High-level operational overview" />

      <div className="flex-1 p-6 space-y-6 overflow-y-auto">
        {/* Overall Status */}
        <Card className={`border-2 ${allHealthy ? 'border-success/30 bg-success/5' : 'border-warning/30 bg-warning/5'}`}>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className={`p-4 rounded-full ${allHealthy ? 'bg-success/20' : 'bg-warning/20'}`}>
                {allHealthy ? (
                  <CheckCircle className="h-8 w-8 text-success" />
                ) : (
                  <AlertTriangle className="h-8 w-8 text-warning" />
                )}
              </div>
              <div>
                <h2 className="text-2xl font-display font-bold">
                  {allHealthy ? 'All Systems Operational' : 'Some Systems Degraded'}
                </h2>
                <p className="text-muted-foreground">
                  {allHealthy
                    ? 'Everything is running smoothly. No action required.'
                    : 'Some services are experiencing higher than normal load.'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* System Status Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {systemStatuses.map((system) => {
            const config = statusConfig[system.status];
            const StatusIcon = config.icon;
            const SystemIcon = system.icon;

            return (
              <Card key={system.name} className="border-border">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="p-2.5 rounded-lg bg-muted">
                        <SystemIcon className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold">{system.name}</h3>
                          <Badge className={config.color} variant="outline">
                            <StatusIcon className="h-3 w-3 mr-1" />
                            {config.label}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{system.description}</p>
                        {system.metric && (
                          <p className="text-sm font-medium text-foreground mt-2">{system.metric}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Recent Events */}
        <Card className="border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-display font-semibold flex items-center gap-2">
              <Clock className="h-5 w-5 text-muted-foreground" />
              Recent System Events
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentEvents.map((event, index) => (
                <div
                  key={index}
                  className="flex items-center gap-4 py-3 border-b border-border last:border-0"
                >
                  <div
                    className={`w-2 h-2 rounded-full ${
                      event.type === 'success'
                        ? 'bg-success'
                        : event.type === 'warning'
                        ? 'bg-warning'
                        : 'bg-muted-foreground'
                    }`}
                  />
                  <div className="flex-1">
                    <p className="text-sm">{event.event}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">{event.time}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Note about scope */}
        <div className="text-center py-4">
          <p className="text-sm text-muted-foreground">
            This dashboard shows high-level operational status for business users.
            <br />
            For detailed technical metrics, please consult your DevOps team.
          </p>
        </div>
      </div>
    </div>
  );
}
