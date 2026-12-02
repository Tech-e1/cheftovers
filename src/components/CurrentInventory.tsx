"use client";

import React from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ShoppingCart, Trash2 } from "lucide-react";
import { showSuccess } from "@/utils/toast";

interface GroceryItem {
  id: string;
  name: string;
  quantity: string;
}

interface CurrentInventoryProps {
  items: GroceryItem[];
  onRemoveItem: (id: string) => void;
}

const CurrentInventory = ({ items, onRemoveItem }: CurrentInventoryProps) => {
  if (items.length === 0) {
    return (
      <Card className="border-green-100">
        <CardHeader>
          <div className="flex items-center gap-3">
            <ShoppingCart className="h-8 w-8 text-green-600" />
            <div>
              <CardTitle className="text-2xl text-green-800">Current Inventory</CardTitle>
              <CardDescription>Your inventory is empty</CardDescription>
            </div>
          </div>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className="border-green-100">
      <CardHeader>
        <div className="flex items-center gap-3">
          <ShoppingCart className="h-8 w-8 text-green-600" />
          <div>
            <CardTitle className="text-2xl text-green-800">Current Inventory</CardTitle>
            <CardDescription>Your current grocery items</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2">
          {items.map((item) => (
            <li key={item.id} className="flex justify-between items-center p-3 bg-green-50 rounded-lg border border-green-100">
              <span className="text-green-800">{item.name} ({item.quantity})</span>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => onRemoveItem(item.id)}
                className="bg-red-500 hover:bg-red-600 text-white flex items-center gap-1"
              >
                <Trash2 className="h-4 w-4" />
                Remove
              </Button>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
};

export default CurrentInventory;