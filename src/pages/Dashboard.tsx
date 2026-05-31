import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Bot, 
  Play, 
  Pause, 
  BarChart3, 
  TrendingUp, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Plus,
  Zap,
  Database,
  Activity,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { useAgent } from '../contexts/AgentContext';
import { useAuth } from '../contexts/AuthContext';

interface StatCardProps {
  title: string;
  value: string | number;
  change?: number;
  icon: React.ComponentType<any>;
  color: string;
  trend?: 'up' | 'down' | 'neutral';
}

const StatCard: React.FC<StatCardProps> = ({ title, value, change, icon: Icon, color, trend }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="card p-6 hover:shadow-medium transition-shadow"
  >
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-secondary-600">{title}</p>
        <p className="text-2xl font-bold text-secondary-900">{value}</p>
        {change !== undefined && (
          <div className="flex items-center mt-1">
            {trend === 'up' ? (
              <ArrowUpRight className="h-4 w-4 text-success-500" />
            ) : trend === 'down' ? (
              <ArrowDownRight className="h-4 w-4 text-error-500" />
            ) : null}
            <span className={`text-sm font-medium ${
              trend === 'up' ? 'text-success-600' : 
              trend === 'down' ? 'text-error-600' : 
              'text-secondary-600'
            }`}>
              {change > 0 ? '+' : ''}{change}%
            </span>
          </div>
        )}
      </div>
      <div className={`p-3 rounded-xl ${color}`}>
        <Icon className="h-6 w-6 text-white" />
      </div>
    </div>
  </motion.div>
);

interface AgentCardProps {
  agent: any;
  onRun: (id: string) => void;
  onStop: (id: string) => void;
}

const AgentCard: React.FC<AgentCardProps> = ({ agent, onRun, onStop }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-success-100 text-success-800';
      case 'paused': return 'bg-warning-100 text-warning-800';
      case 'error': return 'bg-error-100 text-error-800';
      default: return 'bg-secondary-100 text-secondary-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return CheckCircle;
      case 'paused': return Pause;
      case 'error': return XCircle;
      default: return Clock;
    }
  };

  const StatusIcon = getStatusIcon(agent.status);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-6 hover:shadow-medium transition-shadow"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-lg bg-primary-100">
            <Bot className="h-5 w-5 text-primary-600" />
          </div>
          <div>
            <h3 className="font-semibold text-secondary-900">{agent.name}</h3>
            <p className="text-sm text-secondary-600">{agent.description}</p>
          </div>
        </div>
        <span className={`badge ${getStatusColor(agent.status)}`}>
          <StatusIcon className="h-3 w-3 mr-1" />
          {agent.status}
        </span>
      </div>

      <div className="space-y-3 mb-4">
        <div className="flex justify-between text-sm">
          <span className="text-secondary-600">Success Rate</span>
          <span className="font-medium text-secondary-900">{agent.successRate.toFixed(1)}%</span>
        </div>
        <div className="w-full bg-secondary-200 rounded-full h-2">
          <div 
            className="bg-success-500 h-2 rounded-full transition-all duration-300"
            style={{ width: `${agent.successRate}%` }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between text-sm text-secondary-600 mb-4">
        <span>{agent.totalRuns} runs</span>
        <span>{agent.avgDuration.toFixed(0)}ms avg</span>
      </div>

      <div className="flex space-x-2">
        {agent.status === 'active' ? (
          <button
            onClick={() => onStop(agent.id)}
            className="btn btn-outline btn-sm flex-1"
          >
            <Pause className="h-4 w-4 mr-1" />
            Stop
          </button>
        ) : (
          <button
            onClick={() => onRun(agent.id)}
            className="btn btn-primary btn-sm flex-1"
          >
            <Play className="h-4 w-4 mr-1" />
            Run
          </button>
        )}
        <button className="btn btn-ghost btn-sm">
          <Activity className="h-4 w-4" />
        </button>
      </div>
    </motion.div>
  );
};

const Dashboard: React.FC = () => {
  const { agents, runAgent, stopAgent } = useAgent();
  const { user } = useAuth();
  const [recentActivity] = useState([
    { id: 1, type: 'agent_completed', message: 'Data extraction agent completed successfully', time: '2 minutes ago', status: 'success' },
    { id: 2, type: 'agent_failed', message: 'Web scraping agent encountered an error', time: '15 minutes ago', status: 'error' },
    { id: 3, type: 'agent_started', message: 'New monitoring agent started', time: '1 hour ago', status: 'info' },
    { id: 4, type: 'data_extracted', message: '1,247 records extracted from target site', time: '2 hours ago', status: 'success' },
  ]);

  const stats = [
    {
      title: 'Total Agents',
      value: agents.length,
      change: 12,
      icon: Bot,
      color: 'bg-primary-500',
      trend: 'up' as const,
    },
    {
      title: 'Active Runs',
      value: agents.filter(a => a.status === 'active').length,
      change: -5,
      icon: Activity,
      color: 'bg-success-500',
      trend: 'down' as const,
    },
    {
      title: 'Success Rate',
      value: agents.length > 0 ? (agents.reduce((sum, a) => sum + (a.metrics.successRate || 0), 0) / agents.length).toFixed(1) + '%' : '0%',
      change: 8,
      icon: TrendingUp,
      color: 'bg-accent-500',
      trend: 'up' as const,
    },
    {
      title: 'Data Extracted',
      value: '12.4K',
      change: 23,
      icon: Database,
      color: 'bg-warning-500',
      trend: 'up' as const,
    },
  ];

  const quickActions = [
    { name: 'Create Agent', icon: Plus, color: 'bg-primary-500', href: '/agents' },
    { name: 'Build Workflow', icon: Zap, color: 'bg-accent-500', href: '/workflow' },
    { name: 'Extract Data', icon: Database, color: 'bg-success-500', href: '/data' },
    { name: 'View Analytics', icon: BarChart3, color: 'bg-warning-500', href: '/monitoring' },
  ];

  return (
    <div className="space-y-8 min-h-full">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="gradient-bg rounded-2xl p-10 border border-primary-200"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-secondary-900 mb-2">
              Welcome back, {user?.name}! 👋
            </h1>
            <p className="text-lg text-secondary-600">
              Your AI automation platform is ready. Let's build something amazing.
            </p>
          </div>
          <div className="hidden md:block">
            <div className="animate-float">
              <div className="w-32 h-32 bg-gradient-to-br from-primary-400 to-accent-400 rounded-full opacity-20"></div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <StatCard {...stat} />
          </motion.div>
        ))}
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="card p-8"
      >
        <h2 className="text-xl font-semibold text-secondary-900 mb-6">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <a
                key={action.name}
                href={action.href}
                className="flex flex-col items-center p-4 rounded-lg hover:bg-secondary-50 transition-colors group"
              >
                <div className={`p-3 rounded-xl ${action.color} mb-3 group-hover:scale-110 transition-transform`}>
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <span className="text-sm font-medium text-secondary-900">{action.name}</span>
              </a>
            );
          })}
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Agents */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="card p-8"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-secondary-900">Recent Agents</h2>
            <a href="/agents" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
              View all
            </a>
          </div>
          <div className="space-y-4">
            {agents.slice(0, 3).map((agent) => (
              <AgentCard
                key={agent.id}
                agent={agent}
                onRun={runAgent}
                onStop={stopAgent}
              />
            ))}
            {agents.length === 0 && (
              <div className="text-center py-12 px-6">
                <Bot className="h-16 w-16 text-secondary-400 mx-auto mb-6" />
                <h3 className="text-lg font-semibold text-secondary-900 mb-2">No agents created yet</h3>
                <p className="text-secondary-600 mb-8 max-w-md mx-auto">Get started by creating your first AI agent to automate your workflows</p>
                <a href="/agents" className="btn btn-primary btn-lg px-8 py-3">
                  <Plus className="h-5 w-5 mr-2" />
                  Create your first agent
                </a>
              </div>
            )}
          </div>
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="card p-8"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-secondary-900">Recent Activity</h2>
            <a href="/monitoring" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
              View all
            </a>
          </div>
          <div className="space-y-4">
            {recentActivity.map((activity) => {
              const getStatusIcon = (status: string) => {
                switch (status) {
                  case 'success': return CheckCircle;
                  case 'error': return XCircle;
                  default: return AlertCircle;
                }
              };

              const getStatusColor = (status: string) => {
                switch (status) {
                  case 'success': return 'text-success-600';
                  case 'error': return 'text-error-600';
                  default: return 'text-primary-600';
                }
              };

              const StatusIcon = getStatusIcon(activity.status);

              return (
                <div key={activity.id} className="flex items-start space-x-3">
                  <div className={`p-1 rounded-full ${getStatusColor(activity.status)}`}>
                    <StatusIcon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-secondary-900">{activity.message}</p>
                    <p className="text-xs text-secondary-500">{activity.time}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* Performance Overview */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="card p-8"
      >
        <h2 className="text-xl font-semibold text-secondary-900 mb-6">Performance Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-primary-600 mb-2">99.2%</div>
            <div className="text-sm text-secondary-600">Uptime</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-success-600 mb-2">2.3s</div>
            <div className="text-sm text-secondary-600">Avg Response Time</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-accent-600 mb-2">1.2M</div>
            <div className="text-sm text-secondary-600">Requests Processed</div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Dashboard;
