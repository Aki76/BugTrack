import React, { useLayoutEffect, useState } from "react";
import { Monitor, Moon, Sun, ChevronDown } from "lucide-react";

const icons = { light: Sun, dark: Moon, system: Monitor };

export default function ThemePicker({ userId = "guest" }) {
  // Different people can use the same browser without sharing a preference.
  const key = "bugtrack.theme." + userId;
  const [theme, setTheme] = useState(
    () =>
      localStorage.getItem(key) ||
      localStorage.getItem("bugtrack.theme.guest") ||
      "system",
  );
  const Icon = icons[theme] || Monitor;

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(key, theme);
    localStorage.setItem("bugtrack.lastTheme", theme);
  }, [key, theme]);

  return (
    <label className="theme-picker" title="Theme">
      <Icon size={16} aria-hidden="true" />
      <select
        aria-label="Theme"
        value={theme}
        onChange={(event) => setTheme(event.target.value)}
      >
        <option value="light">Light</option>
        <option value="dark">Dark</option>
        <option value="system">System</option>
      </select>
      <ChevronDown size={14} aria-hidden="true" />
    </label>
  );
}
