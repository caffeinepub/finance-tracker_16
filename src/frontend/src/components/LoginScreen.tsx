import { Button } from "@/components/ui/button";
import { Landmark, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function LoginScreen() {
  const { login, loginStatus } = useInternetIdentity();
  const isLoggingIn = loginStatus === "logging-in";

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-sm flex flex-col items-center gap-8"
      >
        <div className="flex flex-col items-center gap-4">
          <div className="w-20 h-20 rounded-2xl bg-primary/20 flex items-center justify-center">
            <Landmark className="w-10 h-10 text-primary" />
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-bold text-foreground">ФинКонтроль</h1>
            <p className="text-muted-foreground mt-1 text-sm">
              Учёт вкладов, кредитов и коммунальных платежей
            </p>
          </div>
        </div>

        <div className="w-full bg-card rounded-2xl p-6 flex flex-col gap-4 shadow-card">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-bold">
                ✓
              </div>
              <span className="text-sm text-foreground">
                Данные синхронизируются между устройствами
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-bold">
                ✓
              </div>
              <span className="text-sm text-foreground">
                Напоминания за 4 дня до платежа
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-bold">
                ✓
              </div>
              <span className="text-sm text-foreground">
                Безопасное хранение в блокчейне
              </span>
            </div>
          </div>

          <Button
            data-ocid="auth.primary_button"
            onClick={() => login()}
            disabled={isLoggingIn}
            className="w-full h-12 text-base font-semibold bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl"
          >
            {isLoggingIn ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Вход...
              </>
            ) : (
              "Войти"
            )}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
