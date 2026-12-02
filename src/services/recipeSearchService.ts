"use client";

import { showError } from "@/utils/toast";

interface Recipe {
  id: string;
  title: string;
  ingredients: string[];
  instructions: string[];
  prepTime?: string;
  servings?: number;
  difficulty?: 'easy' | 'medium' | 'hard';
  category?: string;
  attribution: string;
  sourceUrl?: string;
}

interface ProviderConfig {
  name: string;
  apiKey: string;
  baseUrl: string;
  model: string;
}

/** 
 * Get the current provider configuration from localStorage 
 * Note: This is used for the base URL and model, but the API key is handled server-side
 */
const getProviderConfig = (): ProviderConfig | null => {
  const configStr = localStorage.getItem('aiProviderConfig');
  if (!configStr) return null;
  
  try {
    return JSON.parse(configStr);
  } catch (error) {
    console.error('Error parsing provider config:', error);
    return null;
  }
}

/** 
 * Save provider configuration to localStorage 
 */
const saveProviderConfig = (config: ProviderConfig) => {
  try {
    localStorage.setItem('aiProviderConfig', JSON.stringify(config))
    return true
  } catch (error) {
    console.error('Error saving provider config:', error)
    return false
  }
}

/** 
 * Search for recipes using the configured AI provider 
 * This service now communicates with the server-side API route instead of directly to the provider
 */
export const searchRecipes = async (
  ingredients: { name: string; quantity: string }[],
  excludedRecipes: string[] = []
): Promise<Recipe[]> => {
  // Get provider configuration from localStorage
  const providerConfig = getProviderConfig() || {
    name: 'Nvidia',
    apiKey: '',
    baseUrl: 'https://integrate.api.nvidia.com/v1',
    model: 'meta/llama-3.1-405b-instruct'
  }
  
  // Validate that we have an API key
  if (!providerConfig.apiKey) {
    throw new Error(`API key for ${providerConfig.name} is not configured. Please set up your API key first.`)
  }
  
  try {
    // Transform inventory items into the format expected by the API
    const ingredientsData = ingredients.map(item => ({
      name: item.name,
      quantity: item.quantity
    }))

    // Make request to the server-side API route that proxies to the AI provider
    const response = await fetch('/api/recipe-search', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ingredients: ingredientsData,
        excludedRecipes,
        providerConfig
      })
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.message || `API request failed with status ${response.status}`)
    }

    const recipes = await response.json()

    // Validate and format the recipes
    if (!Array.isArray(recipes) || recipes.length === 0) {
      throw new Error("No valid recipes received from AI provider")
    }

    // Format the recipes with proper IDs and validate structure
    return recipes.slice(0, 5).map((recipe: any, index: number) => {
      if (!recipe.title || !recipe.ingredients || !recipe.instructions || !recipe.attribution) {
        throw new Error(`Invalid recipe structure in response: ${JSON.stringify(recipe)}. All recipes must have title, ingredients, instructions, and attribution.`)
      }

      return {
        id: `generated-${Date.now()}-${index}`,
        title: recipe.title,
        ingredients: Array.isArray(recipe.ingredients) ? recipe.ingredients : [],
        instructions: Array.isArray(recipe.instructions) ? recipe.instructions : [],
        prepTime: recipe.prepTime || `${Math.floor(Math.random() * 30) + 15} mins`,
        servings: recipe.servings || Math.floor(Math.random() * 4) + 2,
        difficulty: recipe.difficulty || ['easy', 'medium', 'hard'][Math.floor(Math.random() * 3)] as 'easy' | 'medium' | 'hard',
        category: recipe.category || 'General',
        attribution: recipe.attribution,
        sourceUrl: recipe.sourceUrl || undefined
      }
    })

  } catch (error) {
    console.error("Error searching for recipes:", error)
    throw error
  }
}