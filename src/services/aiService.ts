"use client";

import { showError } from "@/utils/toast";
import { getProviderConfig } from "@/utils/providerConfig";

interface Recipe {
  id: string;
  title: string;
  ingredients: string[];
  instructions: string[];
  prepTime?: string;
  servings?: number;
  difficulty?: "easy" | "medium" | "hard";
  category?: string;
  attribution: string;
  sourceUrl?: string;
}

export const getActiveProvider = (): { name: string; model: string } | null => {
  const config = getProviderConfig();
  if (!config) return null;
  return { name: config.name, model: config.model };
};

export const generateRecipes = async (
  ingredients: { name: string; quantity: string }[],
  excludedRecipes: string[] = []
): Promise<Recipe[]> => {
  const config = getProviderConfig();

  if (!config || !config.apiKey) {
    throw new Error(
      "No AI provider configured. Please go to Settings and set up your AI provider first."
    );
  }

  const { apiKey, baseUrl, model } = config;

  try {
    const recipeCategories = [
      "Mediterranean", "Asian Fusion", "Mexican", "Italian", "Indian",
      "American Comfort", "French", "Japanese", "Thai", "Middle Eastern",
      "Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free", "Quick Meals",
      "Slow Cooker", "One-Pot", "Baking", "Desserts", "Breakfast",
    ];

    const selectedCategories = [];
    for (let i = 0; i < 5; i++) {
      const randomIndex = Math.floor(Math.random() * recipeCategories.length);
      selectedCategories.push(recipeCategories[randomIndex]);
    }

    const response = await fetch("/api/generate-recipes", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        apiKey,
        baseUrl,
        model,
        messages: [
          {
            role: "system",
            content: `You are a professional chef and culinary expert with extensive knowledge of global cuisines.
            Your task is to suggest 5 REAL, HUMAN-CREATED recipes from established chefs, cookbooks, or reputable culinary sources
            that can be made using ONLY the exact ingredients listed below from the user's inventory.

            IMPORTANT DISTINCTION — TWO DIFFERENT THINGS:
            A) INVENTORY QUANTITIES (what the user HAS): The items and quantities below are what the user currently owns.
            B) RECIPE MEASURES (what the recipe REQUIRES): Each recipe must list its own ingredient quantities as found in the original source.
               These may be DIFFERENT from the inventory quantities. For example, if the user has "2 cups brown rice" in inventory,
               the recipe might require "1 cup brown rice". The recipe measure is independent of what the user owns.

            THE USER'S INVENTORY ITEMS (what they HAVE):
            ${ingredients.map((item) => `- ${item.name} (${item.quantity})`).join("\n")}

            You must only suggest recipes whose ingredients are found in this inventory (plus common condiments/spices).
            Do not substitute with vague categories like "pantry staples".

            IMPORTANT GUIDELINES:
            1. ONLY SUGGEST REAL RECIPES: Only suggest recipes that have been created by human chefs and published in cookbooks,
               culinary magazines, or reputable food websites.
            2. PROPER ATTRIBUTION: Always provide the exact source of each recipe (chef name, cookbook title, website, etc.)
            3. SOURCE URL: If available, include a URL to the original recipe source
            4. VARIETY: Select recipes from different culinary traditions
            5. INGREDIENT USAGE: Use as many of the exact inventory items as possible across the 5 recipes.
               Not every ingredient needs to be in every recipe, but prioritize the exact items listed.
            6. COMMON CONDIMENTS AND SPICES ONLY: You may assume only common condiments and spices (salt, pepper, cooking oil,
               water, vinegar, sugar, common dried herbs like oregano/thyme/basil) are available.
               Do NOT assume any other ingredients beyond what's listed in the inventory above.
            7. NO EDITING RECIPES: Recipes must be sent exactly as found online from the original source.
               Do not modify, adapt, or change ingredients, instructions, or quantities to fit the user's inventory.
               If a recipe requires ingredients not in the inventory, skip it and find a different recipe.
            8. ACCURACY: Ensure the recipes are accurately represented and maintain their original essence.
            9. INGREDIENT MEASURES: Each recipe ingredient must include the exact measure/quantity required by the recipe
               (e.g., "1 cup brown rice", "2 cloves garlic"). This is the recipe's required amount, not the user's inventory amount.

            Each recipe should include:
            - The original recipe title
            - A list of ingredients with measures (use the exact inventory items above plus only common condiments and spices,
              each with its recipe-required quantity like "1 cup", "2 tbsp", etc.)
            - Clear, step-by-step instructions (as they appear in the original source)
            - Estimated preparation time
            - Number of servings
            - Difficulty level (easy, medium, or hard)
            - Category (one of: ${selectedCategories.join(", ")})
            - Attribution (chef name, cookbook title, or website name)
            - Source URL (if available)

            Respond with a valid JSON array of recipe objects, each with these properties:
            "title", "ingredients", "instructions", "prepTime", "servings", "difficulty", "category", "attribution", "sourceUrl"`,
          },
          {
            role: "user",
            content: `Suggest 5 REAL recipes from established human chefs or culinary sources that can be made using these ingredients:
            ${ingredients.map((item) => `${item.name} (${item.quantity})`).join(", ")}

            IMPORTANT: The quantities above are what you HAVE in inventory, not what the recipe requires. Each recipe must list its own
            ingredient measures as found in the original source (e.g., "1 cup rice" even if you have "2 cups rice" in inventory).

            ${excludedRecipes.length > 0
              ? `IMPORTANT: Do NOT include recipes with these titles: ${excludedRecipes.join(", ")}.`
              : `Select completely different recipes that haven't been suggested before.`}

            Focus on these culinary styles for variety: ${selectedCategories.join(", ")}.

            Remember:
            - ONLY suggest real recipes from established chefs or culinary sources
            - Provide proper attribution for each recipe
            - Include source URLs when available
            - Use the ingredients flexibly - not all need to be used in every recipe
            - Ensure each recipe is unique and from a different source if possible
            - Recipes must be sent exactly as found online from the original source — do not edit or adapt them
            - Only common condiments and spices (salt, pepper, oil, water, etc.) may be assumed
            - Include recipe-required measures for each ingredient (distinct from your inventory quantities)`},
        ],
        temperature: 0.7,
        max_tokens: 4096,
        response_format: { type: "json_object" },
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        errorData.message || `API request failed with status ${response.status}`
      );
    }

    const data = await response.json();

    let recipes: Recipe[];

    // Server returns already-formatted recipes array
    if (Array.isArray(data)) {
      recipes = data;
    } else if (data.choices && data.choices[0]?.message?.content) {
      // Fallback: raw AI provider response
      try {
        const content = data.choices[0].message.content;
        const parsed = JSON.parse(content);

        if (Array.isArray(parsed)) {
          recipes = parsed;
        } else if (parsed.recipes && Array.isArray(parsed.recipes)) {
          recipes = parsed.recipes;
        } else if (parsed.recipe && Array.isArray(parsed.recipe)) {
          recipes = parsed.recipe;
        } else {
          recipes = [parsed];
        }
      } catch (parseError) {
        const jsonMatch = data.choices[0].message.content.match(/\\{[\\s\\S]*\\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          recipes = Array.isArray(parsed) ? parsed : [parsed];
        } else {
          throw new Error("Could not extract valid JSON from API response");
        }
      }
    } else {
      throw new Error("Invalid response format from AI API");
    }

    if (!Array.isArray(recipes) || recipes.length === 0) {
      throw new Error("No valid recipes received from API");
    }

    return recipes.slice(0, 5).map((recipe: any, index: number) => {
      if (
        !recipe.title ||
        !recipe.ingredients ||
        !recipe.instructions
      ) {
        throw new Error(
          `Invalid recipe structure in response: ${JSON.stringify(recipe)}`
        );
      }

      return {
        id: `generated-${Date.now()}-${index}`,
        title: recipe.title,
        ingredients: Array.isArray(recipe.ingredients) ? recipe.ingredients : [],
        instructions: Array.isArray(recipe.instructions) ? recipe.instructions : [],
        prepTime: recipe.prepTime || `${Math.floor(Math.random() * 30) + 15} mins`,
        servings: recipe.servings || Math.floor(Math.random() * 4) + 2,
        difficulty:
          recipe.difficulty ||
          ["easy", "medium", "hard"][Math.floor(Math.random() * 3)] as "easy" | "medium" | "hard",
        category:
          recipe.category ||
          selectedCategories[Math.floor(Math.random() * selectedCategories.length)],
        attribution: recipe.attribution || "Chef's creation",
        sourceUrl: recipe.sourceUrl || undefined,
      };
    });
  } catch (error) {
    console.error("Error generating recipes:", error);
    throw error;
  }
};