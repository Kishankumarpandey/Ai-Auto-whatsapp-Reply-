import React from 'react';
import { Smartphone, Shield, Battery, Server, Bell, Lock } from 'lucide-react';
import { AppConfig } from '../types';

interface SettingsPanelProps {
  config: AppConfig;
  onConfigChange: (newConfig: AppConfig) => void;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({ config, onConfigChange }) => {
  
  const handleNativeChange = (field: keyof AppConfig['nativeSettings'], value: boolean) => {
      onConfigChange({ 
          ...config, 
          nativeSettings: { ...config.nativeSettings, [field]: value } 
      });
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col h-[700px]">
      <div className="p-6 border-b border-gray-100 bg-gray-50/50">
         <div className="flex items-center space-x-3">
            <div className="p-2 bg-gray-200 rounded-lg">
                <Server className="w-6 h-6 text-gray-700" />
            </div>
            <div>
                <h2 className="text-xl font-bold text-gray-900">Android System Settings</h2>
                <p className="text-sm text-gray-500">Manage device permissions and background services.</p>
            </div>
         </div>
      </div>

      <div className="p-8">
        <div className="grid grid-cols-1 gap-6">

            {/* Notification Access */}
            <div className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start">
                    <div className="flex items-start space-x-4">
                        <div className={`p-3 rounded-full ${config.nativeSettings.notificationListener ? 'bg-emerald-100' : 'bg-red-100'}`}>
                            <Bell className={`w-6 h-6 ${config.nativeSettings.notificationListener ? 'text-emerald-600' : 'text-red-500'}`} />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-gray-900">Notification Access</h3>
                            <p className="text-sm text-gray-500 mt-1 max-w-sm">
                                Required to read incoming WhatsApp messages from the notification bar.
                            </p>
                        </div>
                    </div>
                    <div className={`w-12 h-6 rounded-full relative cursor-pointer transition-colors ${config.nativeSettings.notificationListener ? 'bg-emerald-500' : 'bg-gray-300'}`} onClick={() => handleNativeChange('notificationListener', !config.nativeSettings.notificationListener)}>
                        <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 shadow-sm transition-all ${config.nativeSettings.notificationListener ? 'left-6.5' : 'left-0.5'}`} />
                    </div>
                </div>
            </div>

            {/* Background Service */}
            <div className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start">
                    <div className="flex items-start space-x-4">
                        <div className={`p-3 rounded-full ${config.nativeSettings.backgroundService ? 'bg-blue-100' : 'bg-gray-100'}`}>
                            <Smartphone className={`w-6 h-6 ${config.nativeSettings.backgroundService ? 'text-blue-600' : 'text-gray-500'}`} />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-gray-900">Background Service</h3>
                            <p className="text-sm text-gray-500 mt-1 max-w-sm">
                                Allows the bot to run continuously even when the app is minimized or closed.
                            </p>
                        </div>
                    </div>
                    <div className={`w-12 h-6 rounded-full relative cursor-pointer transition-colors ${config.nativeSettings.backgroundService ? 'bg-blue-600' : 'bg-gray-300'}`} onClick={() => handleNativeChange('backgroundService', !config.nativeSettings.backgroundService)}>
                        <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 shadow-sm transition-all ${config.nativeSettings.backgroundService ? 'left-6.5' : 'left-0.5'}`} />
                    </div>
                </div>
            </div>

            {/* Battery Optimization */}
            <div className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow">
                 <div className="flex justify-between items-start">
                    <div className="flex items-start space-x-4">
                        <div className={`p-3 rounded-full ${config.nativeSettings.batteryOptimizationDisabled ? 'bg-purple-100' : 'bg-orange-100'}`}>
                            <Battery className={`w-6 h-6 ${config.nativeSettings.batteryOptimizationDisabled ? 'text-purple-600' : 'text-orange-600'}`} />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-gray-900">Ignore Battery Optimization</h3>
                            <p className="text-sm text-gray-500 mt-1 max-w-sm">
                                Prevents Android from killing the background service to save battery.
                            </p>
                        </div>
                    </div>
                    <div className={`w-12 h-6 rounded-full relative cursor-pointer transition-colors ${config.nativeSettings.batteryOptimizationDisabled ? 'bg-purple-600' : 'bg-gray-300'}`} onClick={() => handleNativeChange('batteryOptimizationDisabled', !config.nativeSettings.batteryOptimizationDisabled)}>
                        <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 shadow-sm transition-all ${config.nativeSettings.batteryOptimizationDisabled ? 'left-6.5' : 'left-0.5'}`} />
                    </div>
                </div>
            </div>

            {/* Screen Off Mode */}
            <div className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow">
                 <div className="flex justify-between items-start">
                    <div className="flex items-start space-x-4">
                        <div className={`p-3 rounded-full ${config.nativeSettings.screenOffMode ? 'bg-indigo-100' : 'bg-gray-100'}`}>
                            <Lock className={`w-6 h-6 ${config.nativeSettings.screenOffMode ? 'text-indigo-600' : 'text-gray-500'}`} />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-gray-900">Screen-Off Execution</h3>
                            <p className="text-sm text-gray-500 mt-1 max-w-sm">
                                Enables processing replies even when the device screen is locked/black.
                            </p>
                        </div>
                    </div>
                    <div className={`w-12 h-6 rounded-full relative cursor-pointer transition-colors ${config.nativeSettings.screenOffMode ? 'bg-indigo-600' : 'bg-gray-300'}`} onClick={() => handleNativeChange('screenOffMode', !config.nativeSettings.screenOffMode)}>
                        <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 shadow-sm transition-all ${config.nativeSettings.screenOffMode ? 'left-6.5' : 'left-0.5'}`} />
                    </div>
                </div>
            </div>

        </div>
      </div>
    </div>
  );
};

export default SettingsPanel;