import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  User, 
  Bell, 
  Shield, 
  Globe, 
  Database, 
  Zap, 
  Key, 
  CreditCard, 
  Download, 
  Upload,
  Save,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  Edit3,
  Check,
  X
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

interface SettingSectionProps {
  title: string;
  description: string;
  icon: React.ComponentType<any>;
  children: React.ReactNode;
}

const SettingSection: React.FC<SettingSectionProps> = ({ title, description, icon: Icon, children }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="card p-6"
  >
    <div className="flex items-start space-x-4 mb-6">
      <div className="p-3 rounded-xl bg-primary-100">
        <Icon className="h-6 w-6 text-primary-600" />
      </div>
      <div>
        <h3 className="text-lg font-semibold text-secondary-900">{title}</h3>
        <p className="text-sm text-secondary-600">{description}</p>
      </div>
    </div>
    {children}
  </motion.div>
);

const Settings: React.FC = () => {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();
  const [activeTab, setActiveTab] = useState('profile');
  const [showApiKey, setShowApiKey] = useState(false);
  const [notifications, setNotifications] = useState({
    email: true,
    push: false,
    sms: false,
    agentAlerts: true,
    systemUpdates: true,
    maintenance: false
  });

  const [apiKeys, setApiKeys] = useState([
    { id: '1', name: 'Production API Key', key: 'cortex_live_sk_1234567890abcdef', created: '2024-01-10', lastUsed: '2024-01-15' },
    { id: '2', name: 'Development API Key', key: 'cortex_dev_sk_abcdef1234567890', created: '2024-01-05', lastUsed: '2024-01-14' }
  ]);

  const [proxies, setProxies] = useState([
    { id: '1', name: 'US East', location: 'New York', status: 'active', latency: 45 },
    { id: '2', name: 'EU West', location: 'London', status: 'active', latency: 78 },
    { id: '3', name: 'Asia Pacific', location: 'Singapore', status: 'inactive', latency: 0 }
  ]);

  const tabs = [
    { id: 'profile', name: 'Profile', icon: User },
    { id: 'notifications', name: 'Notifications', icon: Bell },
    { id: 'security', name: 'Security', icon: Shield },
    { id: 'api', name: 'API Keys', icon: Key },
    { id: 'proxies', name: 'Proxies', icon: Globe },
    { id: 'billing', name: 'Billing', icon: CreditCard },
    { id: 'data', name: 'Data & Privacy', icon: Database }
  ];

  const handleNotificationChange = (key: string, value: boolean) => {
    setNotifications(prev => ({ ...prev, [key]: value }));
  };

  const handleCreateApiKey = () => {
    const newKey = {
      id: Date.now().toString(),
      name: 'New API Key',
      key: `cortex_sk_${Math.random().toString(36).substring(2, 15)}`,
      created: new Date().toISOString().split('T')[0],
      lastUsed: 'Never'
    };
    setApiKeys(prev => [...prev, newKey]);
  };

  const handleDeleteApiKey = (id: string) => {
    setApiKeys(prev => prev.filter(key => key.id !== id));
  };

  const handleToggleProxy = (id: string) => {
    setProxies(prev => prev.map(proxy => 
      proxy.id === id 
        ? { ...proxy, status: proxy.status === 'active' ? 'inactive' : 'active' }
        : proxy
    ));
  };

  const renderProfileSettings = () => (
    <SettingSection
      title="Profile Information"
      description="Manage your personal information and account details"
      icon={User}
    >
      <div className="space-y-6">
        <div className="flex items-center space-x-6">
          <div className="h-20 w-20 rounded-full bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center">
            <User className="h-10 w-10 text-white" />
          </div>
          <div>
            <button className="btn btn-outline btn-sm mb-2">
              <Upload className="h-4 w-4 mr-2" />
              Change Avatar
            </button>
            <p className="text-xs text-secondary-500">JPG, PNG or GIF. Max size 2MB.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-2">Full Name</label>
            <input
              type="text"
              defaultValue={user?.name || ''}
              className="input w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-2">Email</label>
            <input
              type="email"
              defaultValue={user?.email || ''}
              className="input w-full"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-secondary-700 mb-2">Bio</label>
          <textarea
            className="textarea w-full"
            rows={3}
            placeholder="Tell us about yourself..."
          />
        </div>

        <div className="flex justify-end">
          <button className="btn btn-primary px-6 py-2">
            <Save className="h-4 w-4 mr-2" />
            Save Changes
          </button>
        </div>
      </div>
    </SettingSection>
  );

  const renderNotificationSettings = () => (
    <SettingSection
      title="Notification Preferences"
      description="Choose how you want to be notified about important events"
      icon={Bell}
    >
      <div className="space-y-6">
        <div>
          <h4 className="font-medium text-secondary-900 mb-4">Communication</h4>
          <div className="space-y-4">
            {Object.entries(notifications).map(([key, value]) => (
              <div key={key} className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-secondary-900 capitalize">
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </p>
                  <p className="text-sm text-secondary-600">
                    {key === 'email' && 'Receive notifications via email'}
                    {key === 'push' && 'Receive push notifications in browser'}
                    {key === 'sms' && 'Receive SMS notifications'}
                    {key === 'agentAlerts' && 'Get notified when agents fail or complete'}
                    {key === 'systemUpdates' && 'Receive updates about system changes'}
                    {key === 'maintenance' && 'Get notified about scheduled maintenance'}
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={value}
                    onChange={(e) => handleNotificationChange(key, e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-secondary-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-secondary-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                </label>
              </div>
            ))}
          </div>
        </div>
      </div>
    </SettingSection>
  );

  const renderSecuritySettings = () => (
    <SettingSection
      title="Security & Privacy"
      description="Manage your account security and privacy settings"
      icon={Shield}
    >
      <div className="space-y-6">
        <div>
          <h4 className="font-medium text-secondary-900 mb-4">Password</h4>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-2">Current Password</label>
              <input type="password" className="input w-full" />
            </div>
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-2">New Password</label>
              <input type="password" className="input w-full" />
            </div>
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-2">Confirm New Password</label>
              <input type="password" className="input w-full" />
            </div>
          </div>
        </div>

        <div>
          <h4 className="font-medium text-secondary-900 mb-4">Two-Factor Authentication</h4>
          <div className="flex items-center justify-between p-4 bg-secondary-50 rounded-lg">
            <div>
              <p className="font-medium text-secondary-900">Authenticator App</p>
              <p className="text-sm text-secondary-600">Use an authenticator app to generate codes</p>
            </div>
            <button className="btn btn-outline btn-sm">Enable</button>
          </div>
        </div>

        <div>
          <h4 className="font-medium text-secondary-900 mb-4">Theme</h4>
          <div className="flex space-x-2">
            {['light', 'dark', 'system'].map((themeOption) => (
              <button
                key={themeOption}
                onClick={() => setTheme(themeOption as any)}
                className={`btn btn-sm ${
                  theme === themeOption ? 'btn-primary' : 'btn-outline'
                }`}
              >
                {themeOption.charAt(0).toUpperCase() + themeOption.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>
    </SettingSection>
  );

  const renderApiSettings = () => (
    <SettingSection
      title="API Keys"
      description="Manage your API keys for programmatic access"
      icon={Key}
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-medium text-secondary-900">API Keys</h4>
            <p className="text-sm text-secondary-600">Use these keys to authenticate API requests</p>
          </div>
          <button
            onClick={handleCreateApiKey}
            className="btn btn-primary btn-sm px-4 py-2"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Key
          </button>
        </div>

        <div className="space-y-4">
          {apiKeys.map((apiKey) => (
            <div key={apiKey.id} className="p-4 border border-secondary-200 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <h5 className="font-medium text-secondary-900">{apiKey.name}</h5>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setShowApiKey(!showApiKey)}
                    className="p-1 rounded hover:bg-secondary-100"
                  >
                    {showApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                  <button
                    onClick={() => handleDeleteApiKey(apiKey.id)}
                    className="p-1 rounded hover:bg-error-100 text-error-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="flex items-center space-x-4 text-sm text-secondary-600">
                <code className="bg-secondary-100 px-2 py-1 rounded font-mono">
                  {showApiKey ? apiKey.key : '••••••••••••••••••••••••••••••••'}
                </code>
                <span>Created: {apiKey.created}</span>
                <span>Last used: {apiKey.lastUsed}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </SettingSection>
  );

  const renderProxySettings = () => (
    <SettingSection
      title="Proxy Configuration"
      description="Manage proxy servers for stealth operations"
      icon={Globe}
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-medium text-secondary-900">Proxy Servers</h4>
            <p className="text-sm text-secondary-600">Configure proxy servers for different regions</p>
          </div>
          <button className="btn btn-primary btn-sm">
            <Plus className="h-4 w-4 mr-2" />
            Add Proxy
          </button>
        </div>

        <div className="space-y-4">
          {proxies.map((proxy) => (
            <div key={proxy.id} className="p-4 border border-secondary-200 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h5 className="font-medium text-secondary-900">{proxy.name}</h5>
                  <p className="text-sm text-secondary-600">{proxy.location}</p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`badge ${
                    proxy.status === 'active' ? 'badge-success' : 'badge-secondary'
                  }`}>
                    {proxy.status}
                  </span>
                  <button
                    onClick={() => handleToggleProxy(proxy.id)}
                    className="btn btn-ghost btn-sm"
                  >
                    {proxy.status === 'active' ? 'Disable' : 'Enable'}
                  </button>
                </div>
              </div>
              <div className="text-sm text-secondary-600">
                Latency: {proxy.latency}ms
              </div>
            </div>
          ))}
        </div>
      </div>
    </SettingSection>
  );

  const renderBillingSettings = () => (
    <SettingSection
      title="Billing & Subscription"
      description="Manage your subscription and billing information"
      icon={CreditCard}
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between p-4 bg-primary-50 rounded-lg">
          <div>
            <h4 className="font-medium text-secondary-900">Current Plan</h4>
            <p className="text-sm text-secondary-600">{user?.plan} Plan</p>
          </div>
          <button className="btn btn-outline btn-sm">Upgrade</button>
        </div>

        <div>
          <h4 className="font-medium text-secondary-900 mb-4">Payment Method</h4>
          <div className="p-4 border border-secondary-200 rounded-lg">
            <div className="flex items-center space-x-3">
              <CreditCard className="h-6 w-6 text-secondary-600" />
              <div>
                <p className="font-medium text-secondary-900">•••• •••• •••• 4242</p>
                <p className="text-sm text-secondary-600">Expires 12/25</p>
              </div>
              <button className="btn btn-ghost btn-sm ml-auto">Edit</button>
            </div>
          </div>
        </div>

        <div>
          <h4 className="font-medium text-secondary-900 mb-4">Usage This Month</h4>
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-secondary-600">API Requests</span>
              <span className="font-medium">12,456 / 50,000</span>
            </div>
            <div className="w-full bg-secondary-200 rounded-full h-2">
              <div className="bg-primary-500 h-2 rounded-full" style={{ width: '25%' }} />
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-secondary-600">Data Extraction</span>
              <span className="font-medium">2.3 GB / 10 GB</span>
            </div>
            <div className="w-full bg-secondary-200 rounded-full h-2">
              <div className="bg-accent-500 h-2 rounded-full" style={{ width: '23%' }} />
            </div>
          </div>
        </div>
      </div>
    </SettingSection>
  );

  const renderDataSettings = () => (
    <SettingSection
      title="Data & Privacy"
      description="Manage your data and privacy preferences"
      icon={Database}
    >
      <div className="space-y-6">
        <div>
          <h4 className="font-medium text-secondary-900 mb-4">Data Export</h4>
          <p className="text-sm text-secondary-600 mb-4">
            Download all your data including agents, workflows, and extracted data
          </p>
          <button className="btn btn-outline">
            <Download className="h-4 w-4 mr-2" />
            Export All Data
          </button>
        </div>

        <div>
          <h4 className="font-medium text-secondary-900 mb-4">Data Retention</h4>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-secondary-900">Log Retention</p>
                <p className="text-sm text-secondary-600">How long to keep activity logs</p>
              </div>
              <select className="input w-32">
                <option>30 days</option>
                <option>90 days</option>
                <option>1 year</option>
                <option>Forever</option>
              </select>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-secondary-900">Extracted Data</p>
                <p className="text-sm text-secondary-600">How long to keep extracted data</p>
              </div>
              <select className="input w-32">
                <option>90 days</option>
                <option>6 months</option>
                <option>1 year</option>
                <option>Forever</option>
              </select>
            </div>
          </div>
        </div>

        <div className="border-t border-secondary-200 pt-6">
          <h4 className="font-medium text-error-600 mb-4">Danger Zone</h4>
          <div className="space-y-3">
            <button className="btn btn-outline text-error-600 border-error-300 hover:bg-error-50 px-6 py-2">
              <Trash2 className="h-4 w-4 mr-2" />
              Delete Account
            </button>
            <p className="text-sm text-secondary-600">
              This action cannot be undone. All your data will be permanently deleted.
            </p>
          </div>
        </div>
      </div>
    </SettingSection>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'profile': return renderProfileSettings();
      case 'notifications': return renderNotificationSettings();
      case 'security': return renderSecuritySettings();
      case 'api': return renderApiSettings();
      case 'proxies': return renderProxySettings();
      case 'billing': return renderBillingSettings();
      case 'data': return renderDataSettings();
      default: return renderProfileSettings();
    }
  };

  return (
    <div className="space-y-6 min-h-full">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-secondary-900">Settings</h1>
        <p className="text-secondary-600">Manage your account and application preferences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="card p-6">
            <nav className="space-y-2">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors ${
                      activeTab === tab.id
                        ? 'bg-primary-100 text-primary-700'
                        : 'text-secondary-600 hover:bg-secondary-100'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span className="font-medium">{tab.name}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          {renderTabContent()}
        </div>
      </div>
    </div>
  );
};

export default Settings;
