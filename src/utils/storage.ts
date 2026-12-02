"use client";

// Simple browser-compatible storage using localStorage
const STORAGE_KEY = 'cheftovers_data.json';

export const saveData = async (key: string, data: any) => {
  try {
    const fullData = {
      [key]: data,
      _metadata: {
        savedAt: new Date().toISOString()
      }
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fullData));
    console.log(`Data saved successfully for key: ${key}`);

    // Also save to Capacitor Preferences for Android
    if (typeof window !== 'undefined' && window.Capacitor) {
      try {
        await window.Capacitor.Plugins.Preferences.set({
          key: `${STORAGE_KEY}_${key}`,
          value: JSON.stringify(data)
        });
        console.log(`Data saved to Capacitor Preferences for key: ${key}`);
      } catch (error) {
        console.error(`Error saving to Capacitor Preferences for key ${key}:`, error);
      }
    }

    return true;
  } catch (error) {
    console.error(`Error saving data for key ${key}:`, error);
    return false;
  }
};

export const loadData = async (key: string) => {
  try {
    // First try to load from localStorage
    const storedData = localStorage.getItem(STORAGE_KEY);
    if (storedData) {
      const parsedData = JSON.parse(storedData);
      const result = parsedData[key];
      console.log(`Data loaded successfully from localStorage for key: ${key}`);
      return result;
    }

    // If not found in localStorage, try Capacitor Preferences
    if (typeof window !== 'undefined' && window.Capacitor) {
      try {
        const { value } = await window.Capacitor.Plugins.Preferences.get({
          key: `${STORAGE_KEY}_${key}`
        });

        if (value) {
          const result = JSON.parse(value);
          console.log(`Data loaded successfully from Capacitor Preferences for key: ${key}`);
          return result;
        }
      } catch (error) {
        console.error(`Error loading from Capacitor Preferences for key ${key}:`, error);
      }
    }

    console.log(`No data found for key: ${key}`);
    return null;
  } catch (error) {
    console.error(`Error loading data for key ${key}:`, error);
    return null;
  }
};

export const removeData = async (key: string) => {
  try {
    const storedData = localStorage.getItem(STORAGE_KEY);
    if (!storedData) {
      return false;
    }

    const parsedData = JSON.parse(storedData);
    delete parsedData[key];

    if (Object.keys(parsedData).length <= 1) { // Only _metadata remains
      localStorage.removeItem(STORAGE_KEY);
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(parsedData));
    }

    // Also remove from Capacitor Preferences
    if (typeof window !== 'undefined' && window.Capacitor) {
      try {
        await window.Capacitor.Plugins.Preferences.remove({
          key: `${STORAGE_KEY}_${key}`
        });
      } catch (error) {
        console.error(`Error removing from Capacitor Preferences for key ${key}:`, error);
      }
    }

    console.log(`Data removed successfully for key: ${key}`);
    return true;
  } catch (error) {
    console.error(`Error removing data for key ${key}:`, error);
    return false;
  }
};

export const clearAllData = async () => {
  try {
    localStorage.removeItem(STORAGE_KEY);

    // Also clear Capacitor Preferences
    if (typeof window !== 'undefined' && window.Capacitor) {
      try {
        await window.Capacitor.Plugins.Preferences.clear();
      } catch (error) {
        console.error('Error clearing Capacitor Preferences:', error);
      }
    }

    console.log('All data cleared successfully');
    return true;
  } catch (error) {
    console.error('Error clearing all data:', error);
    return false;
  }
};

// Function to sync data between localStorage and Capacitor Preferences
export const syncData = async () => {
  if (typeof window === 'undefined' || !window.Capacitor) {
    return;
  }

  try {
    // Get all keys from Capacitor Preferences
    const { keys } = await window.Capacitor.Plugins.Preferences.keys();

    // For each key that matches our pattern, sync with localStorage
    for (const key of keys) {
      if (key.startsWith(`${STORAGE_KEY}_`)) {
        const dataKey = key.replace(`${STORAGE_KEY}_`, '');
        const { value } = await window.Capacitor.Plugins.Preferences.get({ key });

        if (value) {
          const data = JSON.parse(value);
          const storedData = localStorage.getItem(STORAGE_KEY);
          let fullData = storedData ? JSON.parse(storedData) : {};

          fullData[dataKey] = data;
          localStorage.setItem(STORAGE_KEY, JSON.stringify(fullData));
          console.log(`Synced data from Capacitor Preferences to localStorage for key: ${dataKey}`);
        }
      }
    }
  } catch (error) {
    console.error('Error syncing data:', error);
  }
};