"use client";

import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Menu, X, Maximize2, Minimize2, Square } from "lucide-react";

declare global {
  interface Window {
    __TAURI__?: {
      window: {
        minimize: () => Promise<void>;
        maximize: () => Promise<void>;
        close: () => Promise<void>;
        isMaximized: () => Promise<boolean>;
        toggleMaximize: () => Promise<void>;
      };
    };
  }
}

const DesktopMenu = () => {
  const [isMaximized, setIsMaximized] = useState(false);
  const [isTauri, setIsTauri] = useState(false);

  useEffect(() => {
    // Check if we're running in Tauri
    setIsTauri(window.__TAURI__ !== undefined);

    if (window.__TAURI__) {
      // Check if window is maximized
      window.__TAURI__.window.isMaximized().then(setIsMaximized);
    }
  }, []);

  const minimizeWindow = () => {
    if (window.__TAURI__) {
      window.__TAURI__.window.minimize();
    }
  };

  const toggleMaximize = () => {
    if (window.__TAURI__) {
      window.__TAURI__.window.toggleMaximize();
      setIsMaximized(!isMaximized);
    }
  };

  const closeWindow = () => {
    if (window.__TAURI__) {
      window.__TAURI__.window.close();
    }
  };

  if (!isTauri) {
    return null;
  }

  return (
    <div className="flex items-center justify-end bg-green-50 px-4 py-2 border-b border-green-100">
      <div className="flex items-center space-x-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={minimizeWindow}
          className="h-8 w-8 p-0 hover:bg-green-200"
        >
          <Minimize2 className="h-4 w-4 text-green-600" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleMaximize}
          className="h-8 w-8 p-0 hover:bg-green-200"
        >
          {isMaximized ? (
            <Square className="h-4 w-4 text-green-600" />
          ) : (
            <Maximize2 className="h-4 w-4 text-green-600" />
          )}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={closeWindow}
          className="h-8 w-8 p-0 hover:bg-red-200"
        >
          <X className="h-4 w-4 text-red-600" />
        </Button>
      </div>
    </div>
  );
};

export default DesktopMenu;