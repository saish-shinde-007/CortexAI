import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Bot, 
  Eye, 
  Key, 
  LogIn, 
  LogOut, 
  Shield, 
  User, 
  Lock, 
  Mail,
  Play,
  Pause,
  RotateCcw,
  CheckCircle,
  AlertCircle,
  Loader2
} from 'lucide-react';

interface LoginDemoProps {
  onExecute: (operation: any) => Promise<void>;
}

const HumanLikeAgentDemo: React.FC<LoginDemoProps> = ({ onExecute }) => {
  const [isRunning, setIsRunning] = useState(false);
  const [currentStep, setCurrentStep] = useState<string>('');
  const [logs, setLogs] = useState<string[]>([]);
  const [credentials, setCredentials] = useState({
    username: 'demo@example.com',
    password: 'demo123456'
  });

  const addLog = (message: string) => {
    setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${message}`]);
  };

  const clearLogs = () => {
    setLogs([]);
  };

  const executeOperation = async (operation: any) => {
    setIsRunning(true);
    setCurrentStep(operation.description || operation.type);
    addLog(`Starting: ${operation.description || operation.type}`);
    
    try {
      await onExecute(operation);
      addLog(`✅ Completed: ${operation.description || operation.type}`);
    } catch (error) {
      addLog(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsRunning(false);
      setCurrentStep('');
    }
  };

  const loginOperations = [
    {
      id: 'detect-login',
      type: 'ai_detect_login',
      description: 'AI Detect Login Form',
      icon: Eye,
      color: 'bg-blue-500',
      operation: {
        type: 'ai_detect_login',
        description: 'AI analyzing page for login form...'
      }
    },
    {
      id: 'ai-login',
      type: 'ai_login',
      description: 'AI Login with Credentials',
      icon: Bot,
      color: 'bg-purple-500',
      operation: {
        type: 'ai_login',
        description: 'AI-powered login with human-like behavior',
        options: {
          credentials: {
            username: credentials.username,
            password: credentials.password
          },
          humanLike: true
        }
      }
    },
    {
      id: 'manual-login',
      type: 'login',
      description: 'Manual Login',
      icon: LogIn,
      color: 'bg-green-500',
      operation: {
        type: 'login',
        description: 'Standard login with credentials',
        options: {
          credentials: {
            username: credentials.username,
            password: credentials.password
          }
        }
      }
    },
    {
      id: 'ai-logout',
      type: 'ai_logout',
      description: 'AI Logout',
      icon: LogOut,
      color: 'bg-red-500',
      operation: {
        type: 'ai_logout',
        description: 'AI-powered logout detection and execution'
      }
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg p-6 text-white">
        <div className="flex items-center space-x-3 mb-4">
          <Bot className="h-8 w-8" />
          <div>
            <h2 className="text-2xl font-bold">Human-Like Agent Demo</h2>
            <p className="text-purple-100">AI-powered login and authentication automation</p>
          </div>
        </div>
        
        {/* Current Step */}
        {isRunning && currentStep && (
          <div className="bg-white/20 rounded-lg p-4 flex items-center space-x-3">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span className="font-medium">{currentStep}</span>
          </div>
        )}
      </div>

      {/* Credentials Input */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <Key className="h-5 w-5 mr-2 text-gray-600" />
          Login Credentials
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Username/Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={credentials.username}
                onChange={(e) => setCredentials(prev => ({ ...prev, username: e.target.value }))}
                className="pl-10 input w-full"
                placeholder="Enter username or email"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="password"
                value={credentials.password}
                onChange={(e) => setCredentials(prev => ({ ...prev, password: e.target.value }))}
                className="pl-10 input w-full"
                placeholder="Enter password"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Operations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {loginOperations.map((op) => {
          const Icon = op.icon;
          return (
            <motion.div
              key={op.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="bg-white rounded-lg shadow-lg p-6 cursor-pointer hover:shadow-xl transition-shadow"
              onClick={() => !isRunning && executeOperation(op.operation)}
            >
              <div className={`w-12 h-12 ${op.color} rounded-lg flex items-center justify-center mb-4`}>
                <Icon className="h-6 w-6 text-white" />
              </div>
              
              <h3 className="font-semibold text-gray-900 mb-2">{op.description}</h3>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500 capitalize">{op.type}</span>
                {isRunning && currentStep === op.description ? (
                  <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
                ) : (
                  <Play className="h-4 w-4 text-gray-400" />
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Execution Logs */}
      <div className="bg-gray-900 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center">
            <Eye className="h-5 w-5 mr-2 text-green-400" />
            Execution Logs
          </h3>
          <button
            onClick={clearLogs}
            className="flex items-center space-x-2 px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded text-sm text-gray-300 transition-colors"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Clear</span>
          </button>
        </div>
        
        <div className="bg-black rounded-lg p-4 h-64 overflow-y-auto">
          {logs.length === 0 ? (
            <div className="text-gray-500 text-sm italic">
              No logs yet. Click an operation above to start...
            </div>
          ) : (
            <div className="space-y-1">
              {logs.map((log, index) => (
                <div key={index} className="text-sm text-gray-300 font-mono">
                  {log}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Features Info */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <Shield className="h-5 w-5 mr-2 text-blue-600" />
          AI-Powered Features
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <h4 className="font-medium text-gray-900">Login Detection</h4>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• AI analyzes page structure</li>
              <li>• Identifies login forms automatically</li>
              <li>• Detects username/password fields</li>
              <li>• Finds submit buttons</li>
            </ul>
          </div>
          
          <div className="space-y-2">
            <h4 className="font-medium text-gray-900">Human-like Behavior</h4>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Variable typing speed</li>
              <li>• Natural pauses and delays</li>
              <li>• Mouse movement simulation</li>
              <li>• Realistic interaction patterns</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HumanLikeAgentDemo;