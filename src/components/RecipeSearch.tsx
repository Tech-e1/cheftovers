"use client";

import React, { useState, useEffect } from 'react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, X } from "lucide-react";

interface RecipeSearchProps {
  onSearch: (query: string) => void;
  placeholder?: string;
}

const RecipeSearch = ({ onSearch, placeholder = "Search recipes..." }: RecipeSearchProps) => {
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    // Component mounted
    return () => {
      // Component unmounted
    };
  }, []);

  const handleSearch = () => {
    onSearch(searchQuery);
  };

  const handleClear = () => {
    setSearchQuery('');
    onSearch('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="relative w-full max-w-md">
      <div className="flex items-center gap-2">
        <Input
          type="text"
          placeholder={placeholder}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyPress={handleKeyPress}
          className="pl-10 border-green-200 focus:border-green-400"
        />
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-green-500" />
        {searchQuery && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClear}
            className="absolute right-10 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0 text-green-500 hover:bg-green-100"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
        <Button
          onClick={handleSearch}
          className="bg-green-600 hover:bg-green-700 text-white"
        >
          Search
        </Button>
      </div>
    </div>
  );
};

export default RecipeSearch;