export interface Recipe {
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