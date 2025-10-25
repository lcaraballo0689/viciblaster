import { useState, useEffect, useCallback } from 'react';
import { ENV } from '../config/env';

export interface SystemSettings {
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

export function useSettings() {
  const [settings, setSettingsState] = useState<SystemSettings>(defaultSettings);
  const [isLoading, setIsLoading] = useState(true);

  // Load settings from localStorage on mount
  useEffect(() => {
    const loadSettings = () => {
      try {
        const savedSettings = localStorage.getItem('systemSettings');
        if (savedSettings) {
          const parsed = JSON.parse(savedSettings);
          setSettingsState({ ...defaultSettings, ...parsed });
        }
      } catch (error) {
        console.error('Error loading settings:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadSettings();
  }, []);

  // Save settings to localStorage
  const saveSettings = useCallback((newSettings: Partial<SystemSettings>) => {
    setSettingsState((prev) => {
      const updated = { ...prev, ...newSettings };
      try {
        localStorage.setItem('systemSettings', JSON.stringify(updated));
      } catch (error) {
        console.error('Error saving settings:', error);
      }
      return updated;
    });
  }, []);

  // Reset settings to default
  const resetSettings = useCallback(() => {
    setSettingsState(defaultSettings);
    try {
      localStorage.removeItem('systemSettings');
    } catch (error) {
      console.error('Error resetting settings:', error);
    }
  }, []);

  // Get a specific setting
  const getSetting = useCallback(
    <K extends keyof SystemSettings>(key: K): SystemSettings[K] => {
      return settings[key];
    },
    [settings]
  );

  // Update a specific setting
  const updateSetting = useCallback(
    <K extends keyof SystemSettings>(key: K, value: SystemSettings[K]) => {
      saveSettings({ [key]: value } as Partial<SystemSettings>);
    },
    [saveSettings]
  );

  return {
    settings,
    isLoading,
    saveSettings,
    resetSettings,
    getSetting,
    updateSetting,
  };
}
