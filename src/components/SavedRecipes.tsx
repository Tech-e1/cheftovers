"use client";

import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, ChevronUp, Trash2, Star, Download, Clock, Users, Info, Share2, FileText, Link } from "lucide-react";
import { showSuccess, showError } from "@/utils/toast";
import RecipeDifficulty from './RecipeDifficulty';
import { exportRecipeAsHTML, shareContent, formatRecipeAsHTML } from '@/utils/fileUtils';
import type { Recipe } from '@/types/recipe';

interface SavedRecipesProps {
  recipes: Recipe[];
  onRemoveRecipe: (id: string) => void;
}

const SavedRecipes = ({ recipes, onRemoveRecipe }: SavedRecipesProps) => {
  const [expandedRecipe, setExpandedRecipe] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedRecipe(expandedRecipe === id ? null : id);
  };

  const exportRecipe = async (recipe: Recipe) => {
    setIsExporting(recipe.id);
    try {
      // Export as HTML
      await exportRecipeAsHTML(recipe);
    } catch (error) {
      console.error('Error exporting recipe:', error);
      showError(`Failed to export recipe: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setIsExporting(null);
    }
  };

  const shareRecipe = async (recipe: Recipe) => {
    try {
      // Format recipe as HTML
      const htmlContent = formatRecipeAsHTML(recipe);

      if (typeof window !== 'undefined' && window.Capacitor) {
        // On Android, create a temporary file and share it
        const { Filesystem, Directory, Share } = window.Capacitor.Plugins;
        const fileName = `${recipe.title.replace(/\s+/g, '_')}.html`;

        try {
          // Write the HTML file
          await Filesystem.writeFile({
            path: fileName,
            data: htmlContent,
            directory: Directory.Cache,
            recursive: true
          });

          // Share the file
          await Share.share({
            title: recipe.title,
            text: `Check out this recipe: ${recipe.title}`,
            url: `file:///data/user/0/com.teche.Cheftovers/cache/${fileName}`,
            dialogTitle: 'Share Recipe'
          });
        } catch (error) {
          console.error('Error sharing HTML file:', error);
          // Fallback to sharing as text
          await shareContent(htmlContent, recipe.title);
        }
      } else {
        // Web fallback - copy HTML to clipboard
        await navigator.clipboard.writeText(htmlContent);
        showSuccess('Recipe HTML copied to clipboard!');
      }
    } catch (error) {
      console.error('Error sharing recipe:', error);
      showError(`Failed to share recipe: ${error instanceof Error ? error.message : String(error)}`);
    }
  };

  if (recipes.length === 0) {
    return null;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {recipes.map((recipe) => (
        <Collapsible key={recipe.id} open={expandedRecipe === recipe.id}>
          <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-300 border-green-100 h-full flex flex-col">
            <CardHeader className="bg-gradient-to-r from-green-50 to-green-100 pb-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <CardTitle className="text-lg font-bold text-green-800">{recipe.title}</CardTitle>
                  <div className="flex items-center gap-4 mt-2 text-sm text-green-600">
                    {recipe.prepTime && (
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        <span>{recipe.prepTime}</span>
                      </div>
                    )}
                    {recipe.servings && (
                      <div className="flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        <span>{recipe.servings} servings</span>
                      </div>
                    )}
                    {recipe.difficulty && (
                      <RecipeDifficulty difficulty={recipe.difficulty} />
                    )}
                    {recipe.category && (
                      <span className="inline-flex items-center gap-1 bg-green-200 text-green-800 px-2 py-0.5 rounded-full text-xs font-medium">
                        {recipe.category}
                      </span>
                    )}
                  </div>
                </div>
                <CollapsibleTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleExpand(recipe.id)}
                    className="text-green-600 hover:bg-green-200"
                  >
                    {expandedRecipe === recipe.id ? (
                      <ChevronUp className="h-5 w-5" />
                    ) : (
                      <ChevronDown className="h-5 w-5" />
                    )}
                  </Button>
                </CollapsibleTrigger>
              </div>
            </CardHeader>

            <CollapsibleContent className="flex-1">
              <CardContent className="pt-4">
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-md text-green-700 mb-2 flex items-center gap-2">
                      <span className="bg-green-100 text-green-800 rounded-full px-2 py-1 text-xs font-medium">Ingredients</span>
                    </h4>
                    <ul className="list-disc pl-5 space-y-1 text-sm text-gray-700">
                      {recipe.ingredients.map((ingredient, index) => {
                        const text =
                          typeof ingredient === 'string'
                            ? ingredient
                            : ingredient?.name && ingredient?.quantity
                              ? `${ingredient.name} (${ingredient.quantity})`
                              : String(ingredient);
                        return <li key={index}>{text}</li>;
                      })}
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-semibold text-md text-green-700 mb-2 flex items-center gap-2">
                      <span className="bg-green-100 text-green-800 rounded-full px-2 py-1 text-xs font-medium">Instructions</span>
                    </h4>
                    <ol className="list-decimal pl-5 space-y-1 text-sm text-gray-700">
                      {recipe.instructions.map((instruction, index) => (
                        <li key={index} className="mb-1">{instruction}</li>
                      ))}
                    </ol>
                  </div>

                  {/* Attribution Section */}
                  <div className="pt-4 border-t border-green-100">
                    <div className="flex items-start gap-2 text-sm text-gray-600">
                      <Info className="h-4 w-4 text-green-500 mt-0.5" />
                      <div>
                        <span className="font-medium">Recipe Source:</span>
                        <div className="mt-1">
                          {recipe.attribution}
                          {recipe.sourceUrl && (
                            <div className="mt-1">
                              <a
                                href={recipe.sourceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-green-600 hover:text-green-700 flex items-center gap-1"
                              >
                                <Link className="h-3.5 w-3.5" />
                                View Original Recipe
                              </a>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex justify-between pt-4 border-t border-green-100">
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => shareRecipe(recipe)}
                    className="border-green-200 text-green-600 hover:bg-green-50 flex items-center gap-2"
                    disabled={isExporting !== null}
                  >
                    <Share2 className="h-4 w-4" />
                    Share
                  </Button>

                  <Button
                    variant="outline"
                    onClick={() => exportRecipe(recipe)}
                    className="border-green-200 text-green-600 hover:bg-green-50 flex items-center gap-2"
                    disabled={isExporting !== null}
                  >
                    {isExporting === recipe.id ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-green-600"></div>
                        Exporting...
                      </>
                    ) : (
                      <>
                        <FileText className="h-4 w-4" />
                        Export HTML
                      </>
                    )}
                  </Button>
                </div>

                <Button
                  variant="destructive"
                  onClick={() => onRemoveRecipe(recipe.id)}
                  className="bg-red-500 hover:bg-red-600 text-white flex items-center gap-2"
                  disabled={isExporting !== null}
                >
                  <Trash2 className="h-4 w-4" />
                  Remove
                </Button>
              </CardFooter>
            </CollapsibleContent>
          </Card>
        </Collapsible>
      ))}
    </div>
  );
};

export default SavedRecipes;