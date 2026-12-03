"use client";

import React from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, ChevronUp, Star, X, Clock, Users, Tag, Info, Share2, FileText, Link } from "lucide-react";
import RecipeDifficulty from './RecipeDifficulty';
import { exportRecipeAsHTML, shareContent, formatRecipeAsHTML } from '@/utils/fileUtils';
import { showSuccess } from '@/utils/toast';
import type { Recipe } from '@/types/recipe';

interface RecipeCardProps {
  recipe: Recipe;
  onSave: (recipe: Recipe) => void;
  onPass?: (recipe: Recipe) => void;
}

const RecipeCard = ({ recipe, onSave, onPass }: RecipeCardProps) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const [isSharing, setIsSharing] = React.useState(false);
  const [isExporting, setIsExporting] = React.useState(false);

  const handleShare = async () => {
    setIsSharing(true);
    try {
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
    } finally {
      setIsSharing(false);
    }
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await exportRecipeAsHTML(recipe);
    } catch (error) {
      console.error('Error exporting recipe:', error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} className="w-full">
      <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 border-green-100 h-full flex flex-col bg-white">
        {/* Header Section */}
        <CardHeader className="pb-3 pt-4 px-4 bg-gradient-to-r from-green-50 to-green-100">
          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-start">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <CardTitle className="text-lg font-bold text-green-800 truncate">
                    {recipe.title}
                  </CardTitle>
                  {recipe.category && (
                    <span className="inline-flex items-center gap-1 bg-green-200 text-green-800 px-2 py-0.5 rounded-full text-xs font-medium">
                      <Tag className="h-3 w-3" />
                      {recipe.category}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-green-700">
                  {recipe.prepTime && (
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      {recipe.prepTime}
                    </span>
                  )}
                  {recipe.servings && (
                    <span className="flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5" />
                      {recipe.servings} servings
                    </span>
                  )}
                  {recipe.difficulty && (
                    <RecipeDifficulty difficulty={recipe.difficulty} />
                  )}
                </div>
              </div>

              <CollapsibleTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 text-green-600 hover:bg-green-200/80 transition-colors"
                >
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                  <span className="sr-only">Toggle details</span>
                </Button>
              </CollapsibleTrigger>
            </div>
          </div>
        </CardHeader>

        {/* Collapsible Content Section */}
        <CollapsibleContent className="flex-1 overflow-hidden">
          <CardContent className="pt-4 px-4 pb-2">
            <div className="space-y-6">
              {/* Ingredients Section */}
              <div className="space-y-2">
                <h4 className="font-semibold text-sm text-green-700 flex items-center gap-2">
                  <span className="bg-green-100 text-green-800 rounded-full px-2.5 py-0.5 text-xs font-medium">
                    Ingredients
                  </span>
                </h4>
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-gray-700 leading-relaxed">
                  {recipe.ingredients.map((ingredient, index) => {
                    const text =
                      typeof ingredient === 'string'
                        ? ingredient
                        : ingredient?.name && ingredient?.quantity
                          ? `${ingredient.name} (${ingredient.quantity})`
                          : String(ingredient);
                    return (
                      <li key={index} className="hover:text-green-700 transition-colors">
                        {text}
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Instructions Section */}
              <div className="space-y-2">
                <h4 className="font-semibold text-sm text-green-700 flex items-center gap-2">
                  <span className="bg-green-100 text-green-800 rounded-full px-2.5 py-0.5 text-xs font-medium">
                    Instructions
                  </span>
                </h4>
                <ol className="list-decimal pl-5 space-y-2.5 text-sm text-gray-700 leading-relaxed">
                  {recipe.instructions.map((instruction, index) => (
                    <li key={index} className="pl-1">
                      {instruction}
                    </li>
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

          {/* Footer Actions */}
          <CardFooter className="flex justify-between pt-2 px-4 pb-4 border-t border-green-100">
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={handleShare}
                className="border-green-200 text-green-600 hover:bg-green-50 hover:text-green-700 gap-2 transition-colors"
                disabled={isSharing || isExporting}
              >
                {isSharing ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-green-600"></div>
                    Sharing...
                  </>
                ) : (
                  <>
                    <Share2 className="h-4 w-4" />
                    Share
                  </>
                )}
              </Button>

              <Button
                variant="outline"
                onClick={handleExport}
                className="border-green-200 text-green-600 hover:bg-green-50 hover:text-green-700 gap-2 transition-colors"
                disabled={isSharing || isExporting}
              >
                {isExporting ? (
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

              <Button
                onClick={() => onSave(recipe)}
                className="bg-green-600 hover:bg-green-700 text-white gap-2 transition-colors"
              >
                <Star className="h-4 w-4" />
                Save Recipe
              </Button>
            </div>

            {onPass && (
              <Button
                variant="outline"
                onClick={() => onPass(recipe)}
                className="flex-none border-green-200 text-green-600 hover:bg-green-50 hover:text-green-700 gap-2 transition-colors"
              >
                <X className="h-4 w-4" />
                Pass
              </Button>
            )}
          </CardFooter>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
};

export default RecipeCard;