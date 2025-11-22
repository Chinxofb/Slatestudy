import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useTheme } from "@/lib/theme-provider";
import { THEMES, type Theme } from "@shared/schema";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface ThemeSelectorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const themeConfig: Record<Theme, { name: string; description: string; preview: string[] }> = {
  dark: {
    name: "Dark",
    description: "Deep charcoal with purple accents",
    preview: ["#0f0f14", "#a78bfa", "#e4e4e7"],
  },
  light: {
    name: "Light",
    description: "Clean and bright",
    preview: ["#f5f5f5", "#a78bfa", "#18181b"],
  },
  midnight: {
    name: "Midnight Blue",
    description: "Navy depths with cyan glow",
    preview: ["#0a1929", "#06b6d4", "#e0f2fe"],
  },
  neon: {
    name: "Purple Neon",
    description: "Cyberpunk vibes",
    preview: ["#1a0a2e", "#c026d3", "#fae8ff"],
  },
  minimal: {
    name: "Minimal Grey",
    description: "Ultra-clean grayscale",
    preview: ["#18181b", "#71717a", "#f4f4f5"],
  },
};

export function ThemeSelector({ open, onOpenChange }: ThemeSelectorProps) {
  const { theme: currentTheme, setTheme } = useTheme();

  const handleThemeSelect = async (theme: Theme) => {
    await setTheme(theme);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Choose Your Theme</DialogTitle>
          <DialogDescription>
            Customize your learning environment with beautiful themes
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4 py-4">
          {THEMES.map((theme) => {
            const config = themeConfig[theme];
            const isActive = theme === currentTheme;

            return (
              <button
                key={theme}
                onClick={() => handleThemeSelect(theme)}
                className={cn(
                  "relative flex flex-col gap-3 p-4 rounded-lg border-2 transition-all hover-elevate active-elevate-2",
                  isActive
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50"
                )}
                data-testid={`theme-${theme}`}
              >
                {isActive && (
                  <div className="absolute top-2 right-2">
                    <div className="flex items-center justify-center w-5 h-5 rounded-full bg-primary">
                      <Check className="w-3 h-3 text-primary-foreground" />
                    </div>
                  </div>
                )}

                {/* Color Preview */}
                <div className="flex gap-1.5 h-12">
                  {config.preview.map((color, idx) => (
                    <div
                      key={idx}
                      className="flex-1 rounded-md"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>

                {/* Theme Info */}
                <div className="text-left space-y-1">
                  <p className="font-medium text-sm">{config.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {config.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
