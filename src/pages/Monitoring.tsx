import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Activity, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Zap,
  Database,
  Globe,
  Shield,
  BarChart3,
  RefreshCw,
  Filter,
  Download,
  Eye,
  EyeOff,
  Bell,
  Settings
} from 'lucide-react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';

interface Metric {
  id: string;
  name: string;
  value: number;
  change: number;
  trend: 'up' | 'down' | 'neutral';
  icon: React.ComponentType<any>;
  color: string;
}

interface Alert {
  id: string;
  type: 'error' | 'warning' | 'info' | 'success';
  title: string;
  message: string;
  timestamp: string;
  resolved: boolean;
  agentId?: string;
}

interface LogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'warning' | 'error' | 'debug';
  message: string;
  agentId: string;
  agentName: string;
  duration?: number;
  status: 'success' | 'failed' | 'running';
}

const Monitoring: React.FC = () => {
  const [timeRange, setTimeRange] = useState('24h');
  const [selectedAgent, setSelectedAgent] = useState<string>('all');
  const [alerts, setAlerts] = useState<Alert[]>([
    {
      id: '1',
      type: 'error',
      title: 'Agent Failed',
      message: 'Data extraction agent encountered a timeout error',
      timestamp: '2024-01-15T14:30:00Z',
      resolved: false,
      agentId: 'agent-1'
    },
    {
      id: '2',
      type: 'warning',
      title: 'High Memory Usage',
      message: 'Agent memory usage exceeded 80% threshold',
      timestamp: '2024-01-15T14:15:00Z',
      resolved: false,
      agentId: 'agent-2'
    },
    {
      id: '3',
      type: 'success',
      title: 'Agent Completed',
      message: 'Workflow execution completed successfully',
      timestamp: '2024-01-15T14:00:00Z',
      resolved: true,
      agentId: 'agent-3'
    }
  ]);

  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: '1',
      timestamp: '2024-01-15T14:35:00Z',
      level: 'error',
      message: 'Connection timeout after 30 seconds',
      agentId: 'agent-1',
      agentName: 'E-commerce Scraper',
      duration: 30000,
      status: 'failed'
    },
    {
      id: '2',
      timestamp: '2024-01-15T14:30:00Z',
      level: 'info',
      message: 'Starting data extraction workflow',
      agentId: 'agent-2',
      agentName: 'News Scraper',
      status: 'running'
    },
    {
      id: '3',
      timestamp: '2024-01-15T14:25:00Z',
      level: 'info',
      message: 'Successfully extracted 1,247 records',
      agentId: 'agent-3',
      agentName: 'Product Scraper',
      duration: 450000,
      status: 'success'
    }
  ]);

  const metrics: Metric[] = [
    {
      id: '1',
      name: 'Total Requests',
      value: 1247,
      change: 12.5,
      trend: 'up',
      icon: Activity,
      color: 'text-primary-600'
    },
    {
      id: '2',
      name: 'Success Rate',
      value: 94.2,
      change: 2.1,
      trend: 'up',
      icon: CheckCircle,
      color: 'text-success-600'
    },
    {
      id: '3',
      name: 'Avg Response Time',
      value: 2.3,
      change: -5.2,
      trend: 'down',
      icon: Clock,
      color: 'text-warning-600'
    },
    {
      id: '4',
      name: 'Active Agents',
      value: 8,
      change: 0,
      trend: 'neutral',
      icon: Zap,
      color: 'text-accent-600'
    }
  ];

  // Mock data for charts
  const performanceData = [
    { time: '00:00', requests: 45, success: 42, errors: 3 },
    { time: '04:00', requests: 32, success: 30, errors: 2 },
    { time: '08:00', requests: 78, success: 75, errors: 3 },
    { time: '12:00', requests: 156, success: 148, errors: 8 },
    { time: '16:00', requests: 234, success: 221, errors: 13 },
    { time: '20:00', requests: 189, success: 182, errors: 7 },
    { time: '24:00', requests: 98, success: 94, errors: 4 }
  ];

  const agentPerformanceData = [
    { name: 'E-commerce Scraper', requests: 456, success: 432, errors: 24 },
    { name: 'News Scraper', requests: 234, success: 221, errors: 13 },
    { name: 'Product Scraper', requests: 567, success: 545, errors: 22 },
    { name: 'Job Scraper', requests: 123, success: 118, errors: 5 }
  ];

  const errorDistributionData = [
    { name: 'Timeout', value: 45, color: '#ef4444' },
    { name: 'Connection', value: 23, color: '#f97316' },
    { name: 'Parsing', value: 18, color: '#eab308' },
    { name: 'Other', value: 14, color: '#6b7280' }
  ];

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'error': return XCircle;
      case 'warning': return AlertTriangle;
      case 'success': return CheckCircle;
      default: return Bell;
    }
  };

  const getAlertColor = (type: string) => {
    switch (type) {
      case 'error': return 'text-error-600 bg-error-100 border-error-200';
      case 'warning': return 'text-warning-600 bg-warning-100 border-warning-200';
      case 'success': return 'text-success-600 bg-success-100 border-success-200';
      default: return 'text-primary-600 bg-primary-100 border-primary-200';
    }
  };

  const getLogLevelColor = (level: string) => {
    switch (level) {
      case 'error': return 'text-error-600 bg-error-100';
      case 'warning': return 'text-warning-600 bg-warning-100';
      case 'info': return 'text-primary-600 bg-primary-100';
      default: return 'text-secondary-600 bg-secondary-100';
    }
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  const filteredLogs = selectedAgent === 'all' 
    ? logs 
    : logs.filter(log => log.agentId === selectedAgent);

  return (
    <div className="space-y-6 min-h-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900">Monitoring & Analytics</h1>
          <p className="text-secondary-600">Real-time monitoring and performance analytics</p>
        </div>
        <div className="flex items-center space-x-3">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="input w-32"
          >
            <option value="1h">Last Hour</option>
            <option value="24h">Last 24h</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
          </select>
          <button className="btn btn-outline btn-sm">
            <RefreshCw className="h-4 w-4 mr-1" />
            Refresh
          </button>
          <button className="btn btn-outline btn-sm">
            <Download className="h-4 w-4 mr-1" />
            Export
          </button>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric, index) => {
          const Icon = metric.icon;
          return (
            <motion.div
              key={metric.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="card p-8"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl ${metric.color.replace('text-', 'bg-').replace('-600', '-100')}`}>
                  <Icon className={`h-6 w-6 ${metric.color}`} />
                </div>
                <div className="flex items-center space-x-1">
                  {metric.trend === 'up' ? (
                    <TrendingUp className="h-4 w-4 text-success-600" />
                  ) : metric.trend === 'down' ? (
                    <TrendingDown className="h-4 w-4 text-error-600" />
                  ) : null}
                  <span className={`text-sm font-medium ${
                    metric.trend === 'up' ? 'text-success-600' : 
                    metric.trend === 'down' ? 'text-error-600' : 
                    'text-secondary-600'
                  }`}>
                    {metric.change > 0 ? '+' : ''}{metric.change}%
                  </span>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-secondary-600 mb-1">{metric.name}</p>
                <p className="text-2xl font-bold text-secondary-900">
                  {metric.name === 'Avg Response Time' ? `${metric.value}s` : metric.value.toLocaleString()}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Performance Chart */}
        <div className="card p-8">
          <h3 className="text-lg font-semibold text-secondary-900 mb-4">Performance Over Time</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="success" stackId="1" stroke="#22c55e" fill="#22c55e" fillOpacity={0.6} />
              <Area type="monotone" dataKey="errors" stackId="1" stroke="#ef4444" fill="#ef4444" fillOpacity={0.6} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Error Distribution */}
        <div className="card p-8">
          <h3 className="text-lg font-semibold text-secondary-900 mb-4">Error Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={errorDistributionData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {errorDistributionData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Agent Performance */}
      <div className="card p-8">
        <h3 className="text-lg font-semibold text-secondary-900 mb-4">Agent Performance</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={agentPerformanceData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="success" fill="#22c55e" name="Successful" />
            <Bar dataKey="errors" fill="#ef4444" name="Errors" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Alerts */}
        <div className="card p-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-secondary-900">Recent Alerts</h3>
            <button className="btn btn-ghost btn-sm">
              <Settings className="h-4 w-4" />
            </button>
          </div>
          <div className="space-y-3">
            {alerts.slice(0, 5).map((alert) => {
              const AlertIcon = getAlertIcon(alert.type);
              return (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`p-3 rounded-lg border ${getAlertColor(alert.type)} ${
                    alert.resolved ? 'opacity-60' : ''
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <AlertIcon className="h-5 w-5 flex-shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm">{alert.title}</h4>
                      <p className="text-sm opacity-90 mt-1">{alert.message}</p>
                      <p className="text-xs opacity-75 mt-1">{formatTimestamp(alert.timestamp)}</p>
                    </div>
                    {!alert.resolved && (
                      <button className="text-xs px-2 py-1 rounded bg-white/50 hover:bg-white/80 transition-colors">
                        Resolve
                      </button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Activity Logs */}
        <div className="card p-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-secondary-900">Activity Logs</h3>
            <select
              value={selectedAgent}
              onChange={(e) => setSelectedAgent(e.target.value)}
              className="input w-40 text-sm"
            >
              <option value="all">All Agents</option>
              <option value="agent-1">E-commerce Scraper</option>
              <option value="agent-2">News Scraper</option>
              <option value="agent-3">Product Scraper</option>
            </select>
          </div>
          <div className="space-y-3 max-h-96 overflow-y-auto scrollbar-thin">
            {filteredLogs.map((log) => (
              <motion.div
                key={log.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-start space-x-3 p-3 rounded-lg hover:bg-secondary-50 transition-colors"
              >
                <div className={`px-2 py-1 rounded text-xs font-medium ${getLogLevelColor(log.level)}`}>
                  {log.level.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-secondary-900">{log.message}</p>
                  <div className="flex items-center space-x-2 mt-1 text-xs text-secondary-500">
                    <span>{log.agentName}</span>
                    <span>•</span>
                    <span>{formatTimestamp(log.timestamp)}</span>
                    {log.duration && (
                      <>
                        <span>•</span>
                        <span>{log.duration}ms</span>
                      </>
                    )}
                  </div>
                </div>
                <div className={`w-2 h-2 rounded-full ${
                  log.status === 'success' ? 'bg-success-500' :
                  log.status === 'failed' ? 'bg-error-500' :
                  'bg-primary-500'
                }`} />
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Monitoring;
