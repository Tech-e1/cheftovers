"use client";

interface ProviderConfig {
  name: string;
  apiKey: string;
  baseUrl: string;
  model: string;
  cloudflareAccountId?: string;
}

/**
 * Get the current provider configuration from localStorage
 */
export const getProviderConfig = (): ProviderConfig | null => {
  const configStr = localStorage.getItem('aiProviderConfig');
  if (!configStr) return null;
  
  try {
    return JSON.parse(configStr);
  } catch (error) {
    console.error('Error parsing provider config:', error);
    return null;
  }
};

/**
 * Save provider configuration to localStorage
 */
export const saveProviderConfig = (config: ProviderConfig): boolean => {
  try {
    localStorage.setItem('aiProviderConfig', JSON.stringify(config));
    return true;
  } catch (error) {
    console.error('Error saving provider config:', error);
    return false;
  }
};