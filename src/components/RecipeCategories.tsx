"use client";

import React, { useEffect } from 'react';
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { ChefHat, Salad, Sandwich, Soup, Cake, Beef } from "lucide-react";

interface RecipeCategoriesProps {
  onCategoryChange: (category: string) => void;
  selectedCategory: string;
}

const RecipeCategories = ({ onCategoryChange, selectedCategory }: RecipeCategoriesProps) => {
  useEffect(() => {
    // Component mounted
    return () => {
      // Component unmounted
    };
  }, []);

  const categories = [
    { value: "all", icon: <ChefHat className="h-4 w-4" />, label: "All" },
    { value: "vegetarian", icon: <Salad className="h-4 w-4" />, label: "Vegetarian" },
    { value: "main-dish", icon: <Sandwich className="h-4 w-4" />, label: "Main Dish" },
    { value: "soup", icon: <Soup className="h-4 w-4" />, label: "Soup" },
    { value: "dessert", icon: <Cake className="h-4 w-4" />, label: "Dessert" },
    { value: "meat", icon: <Beef className="h-4 w-4" />, label: "Meat" },
  ];

  return (
    <ToggleGroup
      type="single"
      value={selectedCategory}
      onValueChange={onCategoryChange}
      className="flex-wrap justify-start gap-2"
    >
      {categories.map((category) => (
        <ToggleGroupItem
          key={category.value}
          value={category.value}
          aria-label={category.label}
          className="data-[state=on]:bg-green-600 data-[state=on]:text-white border-green-200 hover:bg-green-100"
        >
          <div className="flex items-center gap-2 px-3 py-1">
            {category.icon}
            <span>{category.label}</span>
          </div>
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
};

export default RecipeCategories;