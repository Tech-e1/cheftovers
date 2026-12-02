"use client";

import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { showSuccess, showError } from "@/utils/toast";
import { Key, Eye, EyeOff, Save, Upload, Trash2, Globe } from "lucide-react";
import { backupToNativeStorage, restoreFromNativeStorage, clearNativeStorageBackup } from '@/utils/nativeStorage';
import { saveProviderConfig, getProviderConfig } from '@/utils/providerConfig';

interface ProviderConfig {
  name: string;
  apiKey: string;
  baseUrl: string;
  model: string;
}

interface PresetProvider {
  name: string;
  apiKey: string;
  baseUrl: string;
  model: string;
}

const PRESET_PROVIDERS: PresetProvider[] = [
  {
    name: 'Nvidia',
    apiKey: '',
    baseUrl: 'https://integrate.api.nvidia.com/v1',
    model: 'meta/llama-3.1-405b-instruct'
  },
  {
    name: 'Groq',
    apiKey: '',
    baseUrl: 'https://api.groq.com/openai/v1',
    model: 'llama3-8b-8192'
  },
  {
    name: 'Cloudflare',
    apiKey: '',
    baseUrl: 'https://api.cloudflare.com/client/v4/accounts/{account_id}/ai/run/',
    model: '@cf/meta/llama-3.1-8b-instruct'
  }
];

const ApiKeySetup = () => {
  const [mode, setMode] = useState<'custom' | 'preset'>('preset');
  const [apiKey, setApiKey] = useState('');
    const [showKey, setShowKey] = useState(false);
    const [providerName, setProviderName] = useState('Nvidia');
    const [baseUrl, setBaseUrl] = useState('https://integrate.api.nvidia.com/v1');
    const [model, setModel] = useState('meta/llama-3.1-405b-instruct');
  const [isConfigured, setIsConfigured] = useState(false);
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const config = getProviderConfig();
    if (config) {
      setProviderName(config.name);
      setApiKey(config.apiKey);
      setBaseUrl(config.baseUrl);
      setModel(config.model);
      setMode(config.name === 'Custom' ? 'custom' : 'preset');
      setIsConfigured(true);
    } else {
      const oldMistralKey = localStorage.getItem('mistralApiKey');
      if (oldMistralKey) {
        setProviderName('Nvidia');
        setApiKey(oldMistralKey);
        setBaseUrl('https://integrate.api.nvidia.com/v1');
        setModel('meta/llama-3.1-405b-instruct');
        setIsConfigured(true);
      }
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (!isLoaded) return;

    const config: ProviderConfig = {
      name: providerName,
      apiKey: apiKey.trim(),
      baseUrl: baseUrl.trim(),
      model: model.trim()
    };

    if (apiKey.trim()) {
      saveProviderConfig(config);
      localStorage.setItem('mistralApiKey', apiKey.trim());
      if (!isConfigured) {
        setIsConfigured(true);
      }
    }
  }, [providerName, apiKey, baseUrl, model, isLoaded, isConfigured]);

  const handleSave = () => {
    if (!apiKey.trim()) {
      showError("Please enter a valid API key");
      return;
    }

    const config: ProviderConfig = {
      name: providerName,
      apiKey: apiKey.trim(),
      baseUrl: baseUrl.trim(),
      model: model.trim()
    };

    if (saveProviderConfig(config)) {
      localStorage.setItem('mistralApiKey', apiKey.trim());
      setIsConfigured(true);
      showSuccess(`Configuration saved for ${providerName}!`);
    } else {
      showError("Failed to save configuration");
    }
  };

  const handleClear = () => {
    localStorage.removeItem('mistralApiKey');
    localStorage.removeItem('aiProviderConfig');
    setApiKey('');
    setProviderName('Nvidia');
    setBaseUrl('https://integrate.api.nvidia.com/v1');
    setModel('meta/llama-3.1-405b-instruct');
    setMode('preset');
    setIsConfigured(false);
    showSuccess("Configuration cleared");
  };

  const loadPreset = (preset: PresetProvider) => {
    setProviderName(preset.name);
    setModel(preset.model);
    setApiKey(preset.apiKey);
    setBaseUrl(preset.baseUrl);
  };

  const handleBackup = async () => {
    setIsBackingUp(true);
    try {
      const success = await backupToNativeStorage();
      if (success) {
        showSuccess("Data backed up to native storage successfully!");
      } else {
        showError("Failed to backup data to native storage. Check console for details.");
      }
    } catch (error) {
      showError("Error backing up data to native storage: " + (error as Error).message);
    } finally {
      setIsBackingUp(false);
    }
  };

  const handleRestore = async () => {
    setIsRestoring(true);
    try {
      const success = await restoreFromNativeStorage();
      if (success) {
        showSuccess("Data restored from native storage successfully!");
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      } else {
        showError("Failed to restore data from native storage. Check console for details.");
      }
    } catch (error) {
      showError("Error restoring data from native storage: " + (error as Error).message);
    } finally {
      setIsRestoring(false);
    }
  };

  const handleClearBackup = async () => {
    setIsClearing(true);
    try {
      const success = await clearNativeStorageBackup();
      if (success) {
        showSuccess("Native storage backup cleared successfully!");
      } else {
        showError("Failed to clear native storage backup. Check console for details.");
      }
    } catch (error) {
      showError("Error clearing native storage backup: " + (error as Error).message);
    } finally {
      setIsClearing(false);
    }
  };

  return (
    <Card className="border-green-200">
      <CardHeader>
        <div className="flex items-center gap-3">
          <Globe className="h-8 w-8 text-green-600" />
          <div>
            <CardTitle className="text-2xl text-green-800">AI Provider Settings</CardTitle>
            <CardDescription>
              Choose how you want to configure your AI provider
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Mode Selector */}
          <div className="space-y-2">
            <Label className="text-green-700 font-medium">Setup Mode</Label>
            <div className="flex gap-2">
              <Button
                onClick={() => setMode('preset')}
                variant={mode === 'preset' ? 'default' : 'outline'}
                className="flex-1"
              >
                Presets Only (NVIDIA, Groq, Cloudflare)
              </Button>
              <Button
                onClick={() => setMode('custom')}
                variant={mode === 'custom' ? 'default' : 'outline'}
                className="flex-1"
              >
                Custom Provider (any OpenAI-compatible)
              </Button>
            </div>
          </div>

          {mode === 'preset' ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-green-700">Select a Provider</Label>
                <div className="grid grid-cols-3 gap-2">
                  {PRESET_PROVIDERS.map((preset) => (
                    <Button
                      key={preset.name}
                      type="button"
                      variant={providerName === preset.name ? "default" : "outline"}
                      className="h-auto py-3"
                      onClick={() => loadPreset(preset)}
                    >
                      {preset.name}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="grid gap-3">
                <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col space-y-1.5">
                      <Label htmlFor="presetProviderName" className="text-green-700 text-sm">Provider</Label>
                      <Input
                        id="presetProviderName"
                        value={providerName}
                        onChange={(e) => setProviderName(e.target.value)}
                        className="border-green-200 focus:border-green-400"
                      />
                    </div>
                    <div className="flex flex-col space-y-1.5">
                      <Label htmlFor="presetModel" className="text-green-700 text-sm">Model</Label>
                      <Input
                        id="presetModel"
                        value={model}
                        onChange={(e) => setModel(e.target.value)}
                        className="border-green-200 focus:border-green-400"
                      />
                    </div>
                  </div>
  
                  <div className="flex flex-col space-y-1.5">
                    <Label htmlFor="presetBaseUrl" className="text-green-700 text-sm">API Base URL</Label>
                    <Input
                      id="presetBaseUrl"
                      placeholder="e.g., https://api.cloudflare.com/client/v4/accounts/{account_id}/ai/run/"
                      value={baseUrl}
                      onChange={(e) => setBaseUrl(e.target.value)}
                      className="border-green-200 focus:border-green-400"
                    />
                  </div>

                <div className="flex flex-col space-y-1.5">
                  <Label htmlFor="presetApiKey" className="text-green-700 text-sm">API Key</Label>
                  <div className="relative">
                    <Input
                      id="presetApiKey"
                      type={showKey ? "text" : "password"}
                      placeholder="Enter your API key"
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      className="border-green-200 focus:border-green-400 pr-10"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowKey(!showKey)}
                    >
                      {showKey ? (
                        <EyeOff className="h-4 w-4 text-green-600" />
                      ) : (
                        <Eye className="h-4 w-4 text-green-600" />
                      )}
                    </Button>
                  </div>
                </div>

                <div className="flex gap-2">
                  {!isConfigured ? (
                    <Button
                      onClick={handleSave}
                      className="bg-green-600 hover:bg-green-700 text-white flex items-center gap-2"
                    >
                      <Key className="h-4 w-4" />
                      Save Configuration
                    </Button>
                  ) : (
                    <Button
                      onClick={handleClear}
                      variant="outline"
                      className="border-green-200 text-green-600 hover:bg-green-50 flex items-center gap-2"
                    >
                      <Key className="h-4 w-4" />
                      Clear Configuration
                    </Button>
                  )}
                </div>

                <p className="text-sm text-gray-600">
                  Select one of the supported presets, enter your API key, and save.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid gap-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col space-y-1.5">
                    <Label htmlFor="customProviderName" className="text-green-700">Provider Name</Label>
                    <Input
                      id="customProviderName"
                      placeholder="e.g., OpenAI, Together AI, etc."
                      value={providerName}
                      onChange={(e) => setProviderName(e.target.value)}
                      className="border-green-200 focus:border-green-400"
                    />
                  </div>
                  <div className="flex flex-col space-y-1.5">
                    <Label htmlFor="customModel" className="text-green-700">Model</Label>
                    <Input
                      id="customModel"
                      placeholder="e.g., gpt-4o-mini"
                      value={model}
                      onChange={(e) => setModel(e.target.value)}
                      className="border-green-200 focus:border-green-400"
                    />
                  </div>
                </div>

                <div className="flex flex-col space-y-1.5">
                  <Label htmlFor="customBaseUrl" className="text-green-700">API Base URL</Label>
                  <Input
                    id="customBaseUrl"
                    placeholder="https://api.openai.com/v1"
                    value={baseUrl}
                    onChange={(e) => setBaseUrl(e.target.value)}
                    className="border-green-200 focus:border-green-400"
                  />
                </div>

                <div className="flex flex-col space-y-1.5">
                  <Label htmlFor="customApiKey" className="text-green-700">API Key</Label>
                  <div className="relative">
                    <Input
                      id="customApiKey"
                      type={showKey ? "text" : "password"}
                      placeholder="Enter your API key"
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      className="border-green-200 focus:border-green-400 pr-10"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowKey(!showKey)}
                    >
                      {showKey ? (
                        <EyeOff className="h-4 w-4 text-green-600" />
                      ) : (
                        <Eye className="h-4 w-4 text-green-600" />
                      )}
                    </Button>
                  </div>
                </div>

                <div className="flex gap-2">
                  {!isConfigured ? (
                    <Button
                      onClick={handleSave}
                      className="bg-green-600 hover:bg-green-700 text-white flex items-center gap-2"
                    >
                      <Key className="h-4 w-4" />
                      Save Configuration
                    </Button>
                  ) : (
                    <Button
                      onClick={handleClear}
                      variant="outline"
                      className="border-green-200 text-green-600 hover:bg-green-50 flex items-center gap-2"
                    >
                      <Key className="h-4 w-4" />
                      Clear Configuration
                    </Button>
                  )}
                </div>

                <p className="text-sm text-gray-600">
                  Enter any OpenAI-compatible provider details. Your API key must be compatible with the OpenAI API format.
                </p>
              </div>
            </div>
          )}

          <div className="border-t border-green-200 pt-4 mt-4">
            <h3 className="text-lg font-semibold text-green-700 mb-4">Data Backup</h3>
            <div className="flex flex-wrap gap-2">
              <Button
                onClick={handleBackup}
                disabled={isBackingUp}
                variant="outline"
                className="border-green-200 text-green-600 hover:bg-green-50 flex items-center gap-2"
              >
                <Save className="h-4 w-4" />
                {isBackingUp ? "Backing up..." : "Backup to Native Storage"}
              </Button>

              <Button
                onClick={handleRestore}
                disabled={isRestoring}
                variant="outline"
                className="border-green-200 text-green-600 hover:bg-green-50 flex items-center gap-2"
              >
                <Upload className="h-4 w-4" />
                {isRestoring ? "Restoring..." : "Restore from Native Storage"}
              </Button>

              <Button
                onClick={handleClearBackup}
                disabled={isClearing}
                variant="outline"
                className="border-red-200 text-red-600 hover:bg-red-50 flex items-center gap-2"
              >
                <Trash2 className="h-4 w-4" />
                {isClearing ? "Clearing..." : "Clear Native Storage Backup"}
              </Button>
            </div>
            <p className="text-sm text-gray-600 mt-2">
              Backup your app data to native storage for better reliability on Android devices.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ApiKeySetup;