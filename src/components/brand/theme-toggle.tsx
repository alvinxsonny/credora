"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

const THEME_KEY = "credora:theme";

function subscribeTheme(callback: () => void) {
  window.addEventListener("credora-theme-change", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("credora-theme-change", callback);
    window.removeEventListener("storage", callback);
  };
}

function getThemeSnapshot(): "light" | "dark" {
  try {
    return document.documentElement.classList.contains("dark")
      ? "dark"
      : "light";
  } catch {
    return "light";
  }
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    () => "light"
  );

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    if (next === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch {
      // Ignore
    }
    window.dispatchEvent(new Event("credora-theme-change"));
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      aria-label={
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
      }
      title={
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
      }
      className="h-8 w-8 rounded-lg border border-cloud-200 bg-cloud-100 text-charcoal-900 hover:bg-cloud-200/60"
    >
      {theme === "dark" ? (
        <Sun className="h-3.5 w-3.5 text-orange-400" />
      ) : (
        <Moon className="h-3.5 w-3.5 text-charcoal-600" />
      )}
    </Button>
  );
}
