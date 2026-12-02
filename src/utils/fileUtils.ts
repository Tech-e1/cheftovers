"use client";

import { showError, showSuccess } from "@/utils/toast";

/**
 * Save content to a file with platform-specific handling
 * @param content The content to save
 * @param fileName The name of the file
 * @param mimeType The MIME type of the content
 */
export const saveToFile = async (content: string, fileName: string, mimeType: string = 'application/json') => {
  try {
    // Check if we're in a Capacitor environment
    if (typeof window !== 'undefined' && window.Capacitor) {
      const { Filesystem, Directory, Share } = window.Capacitor.Plugins;

      try {
        // Try using Filesystem API first
        await Filesystem.writeFile({
          path: fileName,
          data: content,
          directory: Directory.Documents,
          recursive: true
        });

        // On Android, offer to share the file
        if (window.Capacitor.getPlatform() === 'android') {
          await Share.share({
            title: 'Share File',
            text: `File saved as ${fileName}`,
            url: `content://com.android.externalstorage.documents/document/primary:Documents/${fileName}`,
            dialogTitle: 'Share File'
          });
        }

        return true;
      } catch (fsError) {
        console.error('Filesystem error:', fsError);

        // Fallback to download method if Filesystem fails
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        return true;
      }
    } else {
      // For web browsers, use the standard download method
      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      return true;
    }
  } catch (error) {
    console.error('Error saving file:', error);
    showError(`Failed to save file: ${error instanceof Error ? error.message : String(error)}`);
    return false;
  }
};

/**
 * Share content with platform-specific handling
 * @param content The content to share
 * @param title The title for the share dialog
 * @param fileName Optional file name if sharing as a file
 */
export const shareContent = async (content: string, title: string, fileName?: string) => {
  try {
    if (typeof window !== 'undefined' && window.Capacitor) {
      const { Share } = window.Capacitor.Plugins;

      if (fileName) {
        // Share as a file
        await Share.share({
          title: title,
          text: `Check out this recipe: ${title}`,
          url: `content://com.android.externalstorage.documents/document/primary:Documents/${fileName}`,
          dialogTitle: title
        });
      } else {
        // Share as text
        await Share.share({
          title: title,
          text: content,
          dialogTitle: title
        });
      }
    } else {
      // Web fallback - copy to clipboard
      await navigator.clipboard.writeText(content);
      return { success: true, message: 'Content copied to clipboard!' };
    }

    return { success: true };
  } catch (error) {
    console.error('Error sharing content:', error);
    return {
      success: false,
      message: `Failed to share content: ${error instanceof Error ? error.message : String(error)}`
    };
  }
};

/**
 * Format a recipe as HTML
 * @param recipe The recipe to format
 * @returns HTML string representation of the recipe
 */
export const formatRecipeAsHTML = (recipe: {
  title: string;
  ingredients: string[];
  instructions: string[];
  prepTime?: string;
  servings?: number;
  difficulty?: 'easy' | 'medium' | 'hard';
  category?: string;
  attribution: string;
  sourceUrl?: string;
}): string => {
  // Create a styled HTML document
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${recipe.title} - Recipe</title>
  <style>
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 800px;
      margin: 0 auto;
      padding: 20px;
      background-color: #f8f9fa;
    }
    .recipe-container {
      background-color: white;
      border-radius: 12px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      padding: 30px;
      margin-bottom: 20px;
    }
    .recipe-header {
      text-align: center;
      margin-bottom: 30px;
      padding-bottom: 20px;
      border-bottom: 1px solid #e9ecef;
    }
    .recipe-title {
      font-size: 2.5rem;
      color: #2d5a3d;
      margin-bottom: 10px;
    }
    .recipe-meta {
      display: flex;
      justify-content: center;
      flex-wrap: wrap;
      gap: 15px;
      color: #6c757d;
      font-size: 0.9rem;
    }
    .meta-item {
      display: flex;
      align-items: center;
      gap: 5px;
    }
    .difficulty {
      display: flex;
      align-items: center;
      gap: 5px;
    }
    .difficulty-easy {
      color: #28a745;
    }
    .difficulty-medium {
      color: #ffc107;
    }
    .difficulty-hard {
      color: #dc3545;
    }
    .section-title {
      font-size: 1.5rem;
      color: #2d5a3d;
      margin-top: 30px;
      margin-bottom: 15px;
      padding-bottom: 5px;
      border-bottom: 2px solid #e9ecef;
    }
    .ingredients-list {
      list-style-type: none;
      padding-left: 0;
    }
    .ingredients-list li {
      margin-bottom: 8px;
      padding-left: 20px;
      position: relative;
    }
    .ingredients-list li:before {
      content: "•";
      color: #2d5a3d;
      position: absolute;
      left: 0;
    }
    .instructions-list {
      counter-reset: step-counter;
      list-style-type: none;
      padding-left: 0;
    }
    .instructions-list li {
      margin-bottom: 15px;
      padding-left: 30px;
      position: relative;
      counter-increment: step-counter;
    }
    .instructions-list li:before {
      content: counter(step-counter);
      background-color: #2d5a3d;
      color: white;
      font-size: 0.8rem;
      font-weight: bold;
      position: absolute;
      left: 0;
      top: 0;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .attribution {
      margin-top: 30px;
      padding-top: 15px;
      border-top: 1px solid #e9ecef;
      font-style: italic;
      color: #6c757d;
      font-size: 0.9rem;
    }
    .category-tag {
      display: inline-block;
      background-color: #e8f5e9;
      color: #2d5a3d;
      padding: 5px 10px;
      border-radius: 20px;
      font-size: 0.8rem;
      font-weight: 600;
    }
    .source-link {
      display: inline-block;
      margin-top: 10px;
      color: #2d5a3d;
      text-decoration: none;
      font-weight: 500;
    }
    .source-link:hover {
      text-decoration: underline;
    }
  </style>
</head>
<body>
  <div class="recipe-container">
    <div class="recipe-header">
      <h1 class="recipe-title">${recipe.title}</h1>
      <div class="recipe-meta">
        ${recipe.category ? `<span class="meta-item"><span class="category-tag">${recipe.category}</span></span>` : ''}
        ${recipe.prepTime ? `<span class="meta-item">⏱️ ${recipe.prepTime}</span>` : ''}
        ${recipe.servings ? `<span class="meta-item">👥 ${recipe.servings} servings</span>` : ''}
        ${recipe.difficulty ? `
        <span class="meta-item difficulty">
          <span class="difficulty-${recipe.difficulty}">🔥 Difficulty: ${recipe.difficulty.charAt(0).toUpperCase() + recipe.difficulty.slice(1)}</span>
        </span>` : ''}
      </div>
    </div>

    <h2 class="section-title">Ingredients</h2>
    <ul class="ingredients-list">
      ${recipe.ingredients.map(ingredient => `<li>${ingredient}</li>`).join('')}
    </ul>

    <h2 class="section-title">Instructions</h2>
    <ol class="instructions-list">
      ${recipe.instructions.map(instruction => `<li>${instruction}</li>`).join('')}
    </ol>

    <div class="attribution">
      Recipe source: ${recipe.attribution}
      ${recipe.sourceUrl ? `<br><a href="${recipe.sourceUrl}" class="source-link" target="_blank">View Original Recipe</a>` : ''}
    </div>
  </div>
</body>
</html>
  `;

  return html;
};

/**
 * Export a recipe as an HTML file
 * @param recipe The recipe to export
 * @param fileName The name of the file (without extension)
 */
export const exportRecipeAsHTML = async (recipe: {
  title: string;
  ingredients: string[];
  instructions: string[];
  prepTime?: string;
  servings?: number;
  difficulty?: 'easy' | 'medium' | 'hard';
  category?: string;
  attribution: string;
  sourceUrl?: string;
}, fileName?: string) => {
  try {
    // Generate HTML content
    const htmlContent = formatRecipeAsHTML(recipe);

    // Create filename if not provided
    const name = fileName || recipe.title.replace(/\s+/g, '_');
    const htmlFileName = `${name}.html`;

    // Check if we're in a Capacitor environment
    if (typeof window !== 'undefined' && window.Capacitor) {
      const { Filesystem, Directory, Share } = window.Capacitor.Plugins;

      try {
        // Try using Filesystem API first
        await Filesystem.writeFile({
          path: htmlFileName,
          data: htmlContent,
          directory: Directory.Documents,
          recursive: true
        });

        // On Android, offer to share the file
        if (window.Capacitor.getPlatform() === 'android') {
          await Share.share({
            title: 'Share Recipe',
            text: `Check out this recipe: ${recipe.title}`,
            url: `content://com.android.externalstorage.documents/document/primary:Documents/${htmlFileName}`,
            dialogTitle: 'Share Recipe'
          });
        }

        showSuccess(`Recipe exported as HTML to Documents folder: ${htmlFileName}`);
        return true;
      } catch (fsError) {
        console.error('Filesystem error:', fsError);

        // Fallback to download method if Filesystem fails
        const blob = new Blob([htmlContent], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = htmlFileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showSuccess(`Recipe "${recipe.title}" exported as HTML!`);
        return true;
      }
    } else {
      // For web browsers, use the standard download method
      const blob = new Blob([htmlContent], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = htmlFileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showSuccess(`Recipe "${recipe.title}" exported as HTML!`);
      return true;
    }
  } catch (error) {
    console.error('Error exporting recipe as HTML:', error);
    showError(`Failed to export recipe: ${error instanceof Error ? error.message : String(error)}`);
    return false;
  }
};