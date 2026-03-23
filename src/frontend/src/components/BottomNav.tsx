import { CreditCard, LayoutDashboard, PiggyBank, Zap } from "lucide-react";
import { motion } from "motion/react";

type Tab = "dashboard" | "deposits" | "credits" | "utilities";

interface BottomNavProps {
  active: Tab;
  onChange: (tab: Tab) => void;
}

const tabs: { id: Tab; label: string; Icon: React.ElementType }[] = [
  { id: "dashboard", label: "Дашборд", Icon: LayoutDashboard },
  { id: "deposits", label: "Вклады", Icon: PiggyBank },
  { id: "credits", label: "Кредиты", Icon: CreditCard },
  { id: "utilities", label: "Коммун.", Icon: Zap },
];

export default function BottomNav({ active, onChange }: BottomNavProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border">
      <div className="flex items-center justify-around h-16 max-w-md mx-auto px-2">
        {tabs.map(({ id, label, Icon }) => {
          const isActive = active === id;
          return (
            <button
              type="button"
              key={id}
              data-ocid={`nav.${id}.link`}
              onClick={() => onChange(id)}
              className="flex flex-col items-center justify-center gap-1 flex-1 h-full relative transition-colors"
            >
              {isActive && (
                <motion.div
                  layoutId="nav-indicator"
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-primary rounded-full"
                />
              )}
              <Icon
                className={`w-5 h-5 transition-colors ${
                  isActive ? "text-primary" : "text-muted-foreground"
                }`}
              />
              <span
                className={`text-xs font-medium transition-colors ${
                  isActive ? "text-primary" : "text-muted-foreground"
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
