"use client";

import React, { useEffect } from 'react';
import { Flame } from "lucide-react";

interface RecipeDifficultyProps {
  difficulty: 'easy' | 'medium' | 'hard';
}

const RecipeDifficulty = ({ difficulty }: RecipeDifficultyProps) => {
  useEffect(() => {
    // Component mounted
    return () => {
      // Component unmounted
    };
  }, [difficulty]);

  const getDifficultyInfo = () => {
    switch (difficulty) {
      case 'easy':
        return { level: 'Easy', color: 'text-green-600', flames: 1 };
      case 'medium':
        return { level: 'Medium', color: 'text-yellow-600', flames: 2 };
      case 'hard':
        return { level: 'Hard', color: 'text-red-600', flames: 3 };
      default:
        return { level: 'Easy', color: 'text-green-600', flames: 1 };
    }
  };

  const { level, color, flames } = getDifficultyInfo();

  return (
    <div className="flex items-center gap-2">
      <span className={`font-medium ${color}`}>{level}</span>
      <div className="flex gap-1">
        {[...Array(3)].map((_, index) => (
          <Flame
            key={index}
            className={`h-4 w-4 ${index < flames ? color : 'text-gray-300'}`}
            fill={index < flames ? 'currentColor' : 'none'}
          />
        ))}
      </div>
    </div>
  );
};

export default RecipeDifficulty;