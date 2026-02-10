import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ChevronLeft, Moon, Sun, Monitor, Languages, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

type Theme = "light" | "dark" | "system";
type Language = "en" | "es" | "fr" | "pt";

const themes: { value: Theme; label: string; icon: any; description: string }[] = [
  { value: "light", label: "Light", icon: Sun, description: "Bright and clean" },
  { value: "dark", label: "Dark", icon: Moon, description: "Easy on the eyes" },
  { value: "system", label: "System", icon: Monitor, description: "Match device settings" },
];

const languages: { value: Language; label: string; native: string }[] = [
  { value: "en", label: "English", native: "English" },
  { value: "es", label: "Spanish", native: "Español" },
  { value: "fr", label: "French", native: "Français" },
  { value: "pt", label: "Portuguese", native: "Português" },
];

const AppearanceSettings = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [theme, setTheme] = useState<Theme>(() => {
    return (localStorage.getItem("theme") as Theme) || "dark";
  });
  const [language, setLanguage] = useState<Language>(() => {
    return (localStorage.getItem("language") as Language) || "en";
  });

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove("light", "dark");

    if (theme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      root.classList.add(systemTheme);
    } else {
      root.classList.add(theme);
    }

    localStorage.setItem("theme", theme);
  }, [theme]);

  const handleThemeChange = (newTheme: Theme) => {
    setTheme(newTheme);
    toast({
      title: "Theme updated",
      description: `Switched to ${newTheme} mode`,
    });
  };

  const handleLanguageChange = (newLanguage: Language) => {
    setLanguage(newLanguage);
    localStorage.setItem("language", newLanguage);
    toast({
      title: "Language updated",
      description: `Language set to ${languages.find(l => l.value === newLanguage)?.label}`,
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background pb-32">
      {/* Header */}
      <header className="px-4 py-4 pt-safe flex items-center gap-4 border-b border-border">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <h1 className="font-display text-lg font-bold text-foreground">Appearance</h1>
      </header>

      <div className="flex-1 overflow-y-auto">
        {/* Theme Section */}
        <section className="p-4">
          <h2 className="text-sm font-medium text-muted-foreground mb-4 px-4">Theme</h2>
          <div className="grid grid-cols-3 gap-3 px-4">
            {themes.map((t) => (
              <motion.button
                key={t.value}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleThemeChange(t.value)}
                className={`relative flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all ${
                  theme === t.value
                    ? "border-primary bg-primary/10"
                    : "border-border bg-card hover:border-muted-foreground/50"
                }`}
              >
                {theme === t.value && (
                  <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                    <Check className="h-3 w-3 text-primary-foreground" />
                  </div>
                )}
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                  theme === t.value ? "bg-primary/20" : "bg-muted"
                }`}>
                  <t.icon className={`h-6 w-6 ${
                    theme === t.value ? "text-primary" : "text-muted-foreground"
                  }`} />
                </div>
                <span className={`text-sm font-medium ${
                  theme === t.value ? "text-primary" : "text-foreground"
                }`}>
                  {t.label}
                </span>
                <span className="text-xs text-muted-foreground text-center">
                  {t.description}
                </span>
              </motion.button>
            ))}
          </div>
        </section>

        {/* Language Section */}
        <section className="p-4">
          <h2 className="text-sm font-medium text-muted-foreground mb-4 px-4">Language</h2>
          <div className="space-y-2 px-4">
            {languages.map((lang) => (
              <motion.button
                key={lang.value}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleLanguageChange(lang.value)}
                className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all ${
                  language === lang.value
                    ? "border-primary bg-primary/10"
                    : "border-border bg-card hover:border-muted-foreground/50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Languages className={`h-5 w-5 ${
                    language === lang.value ? "text-primary" : "text-muted-foreground"
                  }`} />
                  <div className="text-left">
                    <span className={`block font-medium ${
                      language === lang.value ? "text-primary" : "text-foreground"
                    }`}>
                      {lang.label}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {lang.native}
                    </span>
                  </div>
                </div>
                {language === lang.value && (
                  <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                    <Check className="h-4 w-4 text-primary-foreground" />
                  </div>
                )}
              </motion.button>
            ))}
          </div>
        </section>

        {/* Preview Section */}
        <section className="p-4">
          <h2 className="text-sm font-medium text-muted-foreground mb-4 px-4">Preview</h2>
          <div className="mx-4 p-6 rounded-2xl bg-card border border-border">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-secondary" />
              <div>
                <h3 className="font-semibold text-foreground">Sample User</h3>
                <p className="text-sm text-muted-foreground">This is how text looks</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button size="sm" className="flex-1">Primary</Button>
              <Button size="sm" variant="secondary" className="flex-1">Secondary</Button>
              <Button size="sm" variant="outline" className="flex-1">Outline</Button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AppearanceSettings;