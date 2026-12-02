"use client";

import React, { useState, useMemo } from 'react';
import { useAppState } from "@/utils/stateManager";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { showSuccess, showError, showLoading, dismissToast } from "@/utils/toast";
import { Plus, Trash2, ChefHat, Star, X, Download } from "lucide-react";
import RecipeCard from "@/components/RecipeCard";
import CurrentInventory from "@/components/CurrentInventory";
import SavedRecipes from "@/components/SavedRecipes";
import ImportGroceryList from "@/components/ImportGroceryList";
import ApiKeySetup from "@/components/ApiKeySetup";
import RecipeSearch from "@/components/RecipeSearch";
import RecipeCategories from "@/components/RecipeCategories";
import { generateRecipes, getActiveProvider } from "@/services/aiService";
import type { Recipe } from "@/types/recipe";

const Index = () => {
  const { state, updateState, isLoading } = useAppState();
  const [newItem, setNewItem] = useState('');
  const [newQuantity, setNewQuantity] = useState('');
  const [generatedRecipes, setGeneratedRecipes] = useState<Recipe[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [generationCount, setGenerationCount] = useState(0);
  const activeProvider = getActiveProvider();

  // Add item to inventory
  const addToInventory = (item?: { name: string; quantity: string }) => {
    if (!item) {
      if (!newItem.trim()) {
        showError("Please enter an item name");
        return;
      }
      if (!newQuantity.trim()) {
        showError("Please enter a quantity");
        return;
      }
      item = { name: newItem.trim(), quantity: newQuantity.trim() };
    }

    const newId = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    const newInventoryItem = {
      id: newId,
      name: item.name,
      quantity: item.quantity
    };

    updateState({
      inventory: [...state.inventory, newInventoryItem]
    });

    setNewItem('');
    setNewQuantity('');
    showSuccess(`Added ${item.name} to inventory`);
  };

  // Remove item from inventory
  const removeFromInventory = (id: string) => {
    const updatedInventory = state.inventory.filter(item => item.id !== id);
    updateState({
      inventory: updatedInventory
    });
    showSuccess("Item removed from inventory");
  };

  // Save recipe
  const saveRecipe = (recipe: Recipe) => {
    // Check if recipe already exists
    const exists = state.savedRecipes.some(r => r.id === recipe.id);
    if (exists) {
      showError("Recipe already saved");
      return;
    }

    updateState({
      savedRecipes: [...state.savedRecipes, recipe]
    });
    showSuccess(`Recipe "${recipe.title}" saved!`);
  };

  // Remove saved recipe
  const removeSavedRecipe = (id: string) => {
    const updatedSavedRecipes = state.savedRecipes.filter(recipe => recipe.id !== id);
    updateState({
      savedRecipes: updatedSavedRecipes
    });
    showSuccess("Recipe removed from saved recipes");
  };

  // Enhanced pass on recipe function
  const passRecipe = (recipe: Recipe) => {
    // Add the recipe title to passed recipes
    const updatedPassedRecipes = [...state.passedRecipes, recipe.title];

    // Also add similar recipe titles to prevent similar recipes from being generated
    // This helps with the cycling issue
    const similarTitles = [
      recipe.title,
      recipe.title.replace(/with.*$/, '').trim(),
      recipe.title.replace(/and.*$/, '').trim(),
      recipe.title.replace(/\(.*\)/, '').trim(),
      recipe.title.replace(/\[.*\]/, '').trim()
    ];

    // Add all variations to passed recipes (without duplicates)
    const uniqueTitles = [...new Set([...updatedPassedRecipes, ...similarTitles])];

    updateState({
      passedRecipes: uniqueTitles
    });

    // Show a message about the improved pass feature
    showSuccess(`Recipe "${recipe.title}" passed. Similar recipes will be avoided in future generations.`);
  };

  // Generate recipes based on inventory
  const generateRecipesFromInventory = async () => {
    if (state.inventory.length === 0) {
      showError("Your inventory is empty. Add some items first!");
      return;
    }

    setIsGenerating(true);
    const loadingToast = showLoading("Generating creative recipes...");
    setGenerationCount(prev => prev + 1);

    try {
      // Transform inventory items into the format expected by generateRecipes
      const inventoryItems = state.inventory.map(item => ({
        name: item.name,
        quantity: item.quantity
      }));

      const recipes = await generateRecipes(
        inventoryItems,
        state.passedRecipes
      );

      setGeneratedRecipes(recipes);
      showSuccess("New recipes found successfully!");

      // If we've searched multiple times, encourage the user to try different approaches
      if (generationCount >= 3) {
        showSuccess("Tip: Try adding more diverse ingredients or clearing passed recipes for fresh ideas!");
      }

    } catch (error) {
      console.error("Error generating recipes:", error);
      showError(error instanceof Error ? error.message : "Failed to generate recipes");
    } finally {
      dismissToast(loadingToast);
      setIsGenerating(false);
    }
  };

  // Clear passed recipes
  const clearPassedRecipes = () => {
    updateState({
      passedRecipes: []
    });
    showSuccess("Passed recipes list cleared. You'll see all recipe suggestions again.");
  };

  // Handle import of grocery items
  const handleImportItems = (items: { name: string; quantity: string }[]) => {
    const newItems = items.map(item => ({
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      name: item.name,
      quantity: item.quantity
    }));

    updateState({
      inventory: [...state.inventory, ...newItems]
    });

    showSuccess(`Successfully imported ${newItems.length} items to inventory`);
  };

  // Filter recipes based on search and category
  const filteredRecipes = useMemo(() => {
    return generatedRecipes.filter(recipe => {
      // Search filter
      const matchesSearch = searchQuery === '' ||
        recipe.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        recipe.ingredients.some(ingredient =>
          ingredient.toLowerCase().includes(searchQuery.toLowerCase())
        );

      // Category filter
      const matchesCategory = selectedCategory === 'all' ||
        recipe.category?.toLowerCase() === selectedCategory.toLowerCase();

      return matchesSearch && matchesCategory;
    });
  }, [generatedRecipes, searchQuery, selectedCategory]);

  // Filter saved recipes
  const filteredSavedRecipes = useMemo(() => {
    return state.savedRecipes.filter(recipe => {
      // Search filter
      const matchesSearch = searchQuery === '' ||
        recipe.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        recipe.ingredients.some(ingredient =>
          ingredient.toLowerCase().includes(searchQuery.toLowerCase())
        );

      // Category filter
      const matchesCategory = selectedCategory === 'all' ||
        recipe.category?.toLowerCase() === selectedCategory.toLowerCase();

      return matchesSearch && matchesCategory;
    });
  }, [state.savedRecipes, searchQuery, selectedCategory]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500 mx-auto mb-4"></div>
          <p className="text-green-600">Loading your kitchen data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-green-800">Cheftovers</h1>
          <p className="text-green-600 mt-2 max-w-2xl mx-auto">
            Your smart kitchen companion - track groceries and generate creative recipes based on what you have
          </p>
        </div>

        <Tabs defaultValue="inventory" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3 md:grid-cols-4 bg-green-100 rounded-lg p-1">
            <TabsTrigger value="inventory" className="data-[state=active]:bg-green-600 data-[state=active]:text-white">
              Inventory
            </TabsTrigger>
            <TabsTrigger value="recipes" className="data-[state=active]:bg-green-600 data-[state=active]:text-white">
              Recipes
            </TabsTrigger>
            <TabsTrigger value="saved" className="data-[state=active]:bg-green-600 data-[state=active]:text-white">
              Saved Recipes
            </TabsTrigger>
            <TabsTrigger value="settings" className="data-[state=active]:bg-green-600 data-[state=active]:text-white">
              Settings
            </TabsTrigger>
          </TabsList>

          {/* Inventory Tab */}
          <TabsContent value="inventory" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <CurrentInventory
                  items={state.inventory}
                  onRemoveItem={removeFromInventory}
                />
              </div>

              <div className="space-y-6">
                <Card className="border-green-100">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <Plus className="h-8 w-8 text-green-600" />
                      <div>
                        <CardTitle className="text-2xl text-green-800">Add to Inventory</CardTitle>
                        <CardDescription>Add items to your current inventory</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid w-full items-center gap-4">
                      <div className="flex flex-col space-y-1.5">
                        <Label htmlFor="item" className="text-green-700">Item</Label>
                        <Input
                          id="item"
                          placeholder="Enter item name"
                          value={newItem}
                          onChange={(e) => setNewItem(e.target.value)}
                          className="border-green-200 focus:border-green-400"
                        />
                      </div>
                      <div className="flex flex-col space-y-1.5">
                        <Label htmlFor="quantity" className="text-green-700">Quantity</Label>
                        <Input
                          id="quantity"
                          placeholder="Enter quantity"
                          value={newQuantity}
                          onChange={(e) => setNewQuantity(e.target.value)}
                          className="border-green-200 focus:border-green-400"
                        />
                      </div>
                      <Button
                        onClick={() => addToInventory()}
                        className="bg-green-600 hover:bg-green-700 text-white flex items-center gap-2"
                      >
                        <Plus className="h-4 w-4" />
                        Add to Inventory
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <ImportGroceryList
                  onImport={handleImportItems}
                />
              </div>
            </div>
          </TabsContent>

          {/* Recipes Tab */}
          <TabsContent value="recipes" className="mt-6">
            <div className="space-y-6">
              <Card className="border-green-100">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <ChefHat className="h-8 w-8 text-green-600" />
                    <div>
                      <CardTitle className="text-2xl text-green-800">Recipe Generator</CardTitle>
                      <CardDescription>Generate creative recipes based on your inventory</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col sm:flex-row gap-4 items-start">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-green-700 bg-green-100 px-2 py-1 rounded">
                        Active AI: {activeProvider?.name || "Not configured"}
                      </span>
                      <Button
                        onClick={generateRecipesFromInventory}
                        disabled={isGenerating}
                        className="bg-green-600 hover:bg-green-700 text-white flex items-center gap-2"
                      >
                        <ChefHat className="h-4 w-4" />
                        {isGenerating ? "Generating..." : "Generate Recipes"}
                      </Button>

                      {state.passedRecipes.length > 0 && (
                        <Button
                          onClick={clearPassedRecipes}
                          variant="outline"
                          className="border-yellow-200 text-yellow-600 hover:bg-yellow-50 flex items-center gap-2"
                        >
                          <X className="h-4 w-4" />
                          Clear Passed ({state.passedRecipes.length})
                        </Button>
                      )}
                    </div>

                    {generatedRecipes.length > 0 && (
                      <div className="flex flex-col sm:flex-row gap-4 w-full">
                        <RecipeSearch
                          onSearch={setSearchQuery}
                          placeholder="Search generated recipes..."
                        />
                        <RecipeCategories
                          onCategoryChange={setSelectedCategory}
                          selectedCategory={selectedCategory}
                        />
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {generatedRecipes.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-green-800">Generated Recipes ({filteredRecipes.length})</h3>
                  {filteredRecipes.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {filteredRecipes.map((recipe) => (
                        <RecipeCard
                          key={recipe.id}
                          recipe={recipe}
                          onSave={saveRecipe}
                          onPass={passRecipe}
                        />
                      ))}
                    </div>
                  ) : (
                    <Card className="border-green-100">
                      <CardContent className="pt-6">
                        <p className="text-center text-green-600">
                          No recipes match your search criteria. Try adjusting your search or category filters.
                        </p>
                        <p className="text-center text-sm text-green-500 mt-2">
                          You might also try clearing your passed recipes list for fresh ideas.
                        </p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              )}
            </div>
          </TabsContent>

          {/* Saved Recipes Tab */}
          <TabsContent value="saved" className="mt-6">
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <RecipeSearch
                  onSearch={setSearchQuery}
                  placeholder="Search saved recipes..."
                />
                <RecipeCategories
                  onCategoryChange={setSelectedCategory}
                  selectedCategory={selectedCategory}
                />
              </div>

              {filteredSavedRecipes.length > 0 ? (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-green-800">Saved Recipes ({filteredSavedRecipes.length})</h3>
                  <SavedRecipes
                    recipes={filteredSavedRecipes}
                    onRemoveRecipe={removeSavedRecipe}
                  />
                </div>
              ) : (
                <Card className="border-green-100">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <Star className="h-8 w-8 text-green-600" />
                      <div>
                        <CardTitle className="text-2xl text-green-800">Saved Recipes</CardTitle>
                        <CardDescription>
                          {searchQuery || selectedCategory !== 'all'
                            ? "No saved recipes match your search criteria"
                            : "You haven't saved any recipes yet"}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="mt-6">
            <ApiKeySetup />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Index;