"use client";

import { Bell, Search, Sun, Moon, Menu } from "lucide-react";
import { useTheme } from "next-themes";
import { useState } from "react";

export function DashboardTopbar() {
  const { theme, setTheme } = useTheme();
  const [notifOpen, setNotifOpen] = useState(false);

  return (
    <header className="h-16 glass border-b border-white/10 flex items-center justify-between px-6 shrink-0 sticky top-0 z-30">
      {/* Left: Mobile Menu + Title */}
      <div className="flex items-center gap-4">
        <button className="md:hidden w-9 h-9 rounded-lg glass border border-white/10 flex items-center justify-center">
          <Menu className="w-4 h-4" />
        </button>
        <div className="hidden sm:flex items-center gap-2 glass rounded-lg px-3 py-2 border border-white/10 w-64">
          <Search className="w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search PNR, trains..."
            className="bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none flex-1"
          />
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="w-9 h-9 rounded-lg glass border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors"
        >
          {theme === "dark" ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-indigo-600" />
          )}
        </button>

        <div className="relative">
          <button
            onClick={() => setNotifOpen(!notifOpen)}
            className="w-9 h-9 rounded-lg glass border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors relative"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 ring-1 ring-background" />
          </button>
        </div>

        {/* Avatar */}
        <div className="w-9 h-9 rounded-full gradient-primary flex items-center justify-center cursor-pointer">
          <span className="text-white text-sm font-bold">R</span>
        </div>
      </div>
    </header>
  );
}
