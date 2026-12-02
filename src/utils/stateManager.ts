"use client";

import { useState, useEffect } from 'react';
import { saveData, loadData, syncData } from './storage';
import type { Recipe } from '@/types/recipe';

interface GroceryItem {
  id: string;
  name: string;
  quantity: string;
}

interface AppState {
  inventory: GroceryItem[];
  savedRecipes: Recipe[];
  passedRecipes: string[];
}

const DEFAULT_STATE: AppState = {
  inventory: [],
  savedRecipes: [],
  passedRecipes: [],
};

export const useAppState = () => {
  const [state, setState] = useState<AppState>(DEFAULT_STATE);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Load state from storage on initial render
  useEffect(() => {
    const loadState = async () => {
      try {
        // Sync data between storage systems
        await syncData();

        const savedState = await loadData('appState');
        if (savedState) {
          // Ensure we have valid data structure
          const validState = {
            inventory: Array.isArray(savedState.inventory) ? savedState.inventory : [],
            savedRecipes: Array.isArray(savedState.savedRecipes) ? savedState.savedRecipes : [],
            passedRecipes: Array.isArray(savedState.passedRecipes) ? savedState.passedRecipes : []
          };
          setState(prev => ({
            ...prev,
            ...validState
          }));
        }
      } catch (error) {
        console.error('Failed to load state:', error);
        // Fallback to default state if there's an error
        setState(DEFAULT_STATE);
      } finally {
        setIsLoading(false);
      }
    };

    loadState();
  }, []);

  // Save state to storage whenever it changes
  useEffect(() => {
    if (!isLoading && !isSaving) {
      const saveState = async () => {
        setIsSaving(true);
        try {
          // Create a deep copy of the state to avoid reference issues
          const stateToSave = JSON.parse(JSON.stringify(state));
          const success = await saveData('appState', stateToSave);
          if (!success) {
            console.error('Failed to save state');
          }
        } catch (error) {
          console.error('Error saving state:', error);
        } finally {
          setIsSaving(false);
        }
      };

      // Use a small delay to prevent too many rapid saves
      const timer = setTimeout(saveState, 500);
      return () => clearTimeout(timer);
    }
  }, [state, isLoading, isSaving]);

  const updateState = (updates: Partial<AppState>) => {
    setState(prev => ({
      ...prev,
      ...updates
    }));
  };

  return {
    state,
    updateState,
    isLoading,
    isSaving
  };
};