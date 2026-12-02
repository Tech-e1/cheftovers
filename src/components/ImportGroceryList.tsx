"use client";

import React, { useRef } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { showSuccess, showError } from "@/utils/toast";
import { Upload } from "lucide-react";

interface GroceryItem {
  name: string;
  quantity: string;
}

interface ImportGroceryListProps {
  onImport: (items: GroceryItem[]) => void;
}

const ImportGroceryList = ({ onImport }: ImportGroceryListProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        let items = JSON.parse(content);

        // Handle different JSON formats
        if (!Array.isArray(items)) {
          // If it's an object with items, try to extract them
          if (items && typeof items === 'object') {
            const values = Object.values(items);
            if (Array.isArray(values[0])) {
              items = values[0]; // Take the first array if there are multiple
            } else {
              items = values; // Use all values if they're not in an array
            }
          } else {
            throw new Error("Invalid file format");
          }
        }

        // Validate and normalize each item
        const validItems: GroceryItem[] = [];
        items.forEach((item: any) => {
          if (!item) return;

          // Handle different item formats
          let name: string;
          let quantity: string;

          if (typeof item === 'string') {
            // If item is just a string, use it as name with empty quantity
            name = item;
            quantity = '';
          } else if (typeof item === 'object') {
            // Extract name and quantity from object
            name = item.name || item.item || item.product || '';
            quantity = item.quantity || item.qty || item.amount || '';

            // If name is still empty, try to use the object keys
            if (!name && Object.keys(item).length > 0) {
              name = Object.keys(item)[0];
              quantity = item[name] || '';
            }
          } else {
            return; // Skip invalid items
          }

          // Clean up the values
          name = name.toString().trim();
          quantity = quantity.toString().trim();

          if (name) {
            validItems.push({
              name,
              quantity: quantity || '1' // Default to '1' if no quantity specified
            });
          }
        });

        if (validItems.length === 0) {
          showError("No valid items found in the file.");
          return;
        }

        onImport(validItems);
        showSuccess(`Successfully imported ${validItems.length} items`);
      } catch (error) {
        console.error("Error parsing file:", error);
        showError("Error parsing the file. Please make sure it's a valid JSON file with grocery items.");
      }
    };
    reader.readAsText(file);
  };

  const handleImportClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // Add a function to handle the default grocery list import
  const handleImportDefaultList = () => {
    try {
      // This is the default grocery list from your grocerylist.json file
      const defaultList: GroceryItem[] = [
        { name: "brown Rice", quantity: "2lbs" },
        { name: "oats", quantity: "30lb" },
        { name: "whole wheat pasta", quantity: "5lb" },
        { name: "couscous", quantity: "2lb" },
        { name: "Lentils", quantity: "2lb" },
        { name: "chickpeas", quantity: "2lb" },
        { name: "black beans", quantity: "2lb" },
        { name: "kidney beans", quantity: "2lb" },
        { name: "whole wheat Flour", quantity: "5lb" },
        { name: "Almonds", quantity: "5oz" },
        { name: "walnuts", quantity: "5oz" },
        { name: "cashews", quantity: "8oz" },
        { name: "chia-flax seed meal", quantity: "1lb" },
        { name: "pumpkin seeds", quantity: "10oz" },
        { name: "sunflower seeds", quantity: "1lb" },
        { name: "almond milk", quantity: "48oz" },
        { name: "Apple cider vinegar", quantity: "42oz" },
        { name: "tahini", quantity: "24oz" },
        { name: "peanut butter", quantity: "16oz" },
        { name: "marinara", quantity: "30oz" },
        { name: "Bananas", quantity: "1 bunch" },
        { name: "apples", quantity: "4lb" },
        { name: "citrus", quantity: "4lb" },
        { name: "avocados", quantity: "3 medium" },
        { name: "Soy sauce/tamari", quantity: "16oz" }
      ];

      onImport(defaultList);
      showSuccess(`Successfully imported ${defaultList.length} default grocery items`);
    } catch (error) {
      showError("Failed to import default grocery list");
    }
  };

  return (
    <Card className="border-green-100">
      <CardHeader>
        <div className="flex items-center gap-3">
          <Upload className="h-8 w-8 text-green-600" />
          <div>
            <CardTitle className="text-2xl text-green-800">Import Inventory Items</CardTitle>
            <CardDescription>Import items from a JSON file or use our default list</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid w-full items-center gap-4">
          <div className="flex flex-col space-y-1.5">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".json"
              style={{ display: 'none' }}
            />
            <div className="flex gap-2">
              <Button
                onClick={handleImportClick}
                className="bg-green-600 hover:bg-green-700 text-white flex items-center gap-2"
              >
                <Upload className="h-4 w-4" />
                Import from File
              </Button>
              <Button
                onClick={handleImportDefaultList}
                variant="outline"
                className="border-green-200 text-green-600 hover:bg-green-50 flex items-center gap-2"
              >
                <Upload className="h-4 w-4" />
                Use Default List
              </Button>
            </div>
          </div>
          <p className="text-sm text-gray-600">
            Upload a JSON file containing grocery items or use our default healthy grocery list.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default ImportGroceryList;