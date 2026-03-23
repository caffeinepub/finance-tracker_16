import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, CreditCard, PiggyBank, Zap } from "lucide-react";
import { motion } from "motion/react";
import {
  useGetUpcomingPayments,
  useGetUserCredits,
  useGetUserDeposits,
  useGetUserUtilityServices,
} from "../hooks/useQueries";
import {
  formatCurrency,
  formatDate,
  isDueWithin4Days,
  isEndDateWithin4Days,
} from "../lib/format";

interface DashboardProps {
  username?: string;
}

export default function Dashboard({ username }: DashboardProps) {
  const { data: upcoming, isLoading: loadingUpcoming } =
    useGetUpcomingPayments();
  const { data: deposits, isLoading: loadingDeposits } = useGetUserDeposits();
  const { data: credits, isLoading: loadingCredits } = useGetUserCredits();
  const { data: utilities, isLoading: loadingUtilities } =
    useGetUserUtilityServices();

  const isLoading =
    loadingUpcoming || loadingDeposits || loadingCredits || loadingUtilities;

  const localUpcoming: { label: string; key: string }[] = [];

  if (credits) {
    for (const c of credits) {
      if (isDueWithin4Days(c.paymentDayOfMonth)) {
        localUpcoming.push({
          label: `Платёж по «${c.name}» (${c.bankName}): ${formatCurrency(c.monthlyPayment)} — ${Number(c.paymentDayOfMonth)}-го числа`,
          key: `credit-${c.name}`,
        });
      }
    }
  }

  if (utilities) {
    for (const u of utilities) {
      if (u.isActive && isDueWithin4Days(u.dueDayOfMonth)) {
        localUpcoming.push({
          label: `Коммунальный платёж «${u.name}»: ${formatCurrency(u.monthlyAmount)} — ${Number(u.dueDayOfMonth)}-го числа`,
          key: `utility-${u.name}`,
        });
      }
    }
  }

  if (deposits) {
    for (const d of deposits) {
      if (isEndDateWithin4Days(d.endDate)) {
        localUpcoming.push({
          label: `Вклад в «${d.bankName}» закрывается ${formatDate(d.endDate)}`,
          key: `deposit-${d.bankName}`,
        });
      }
    }
  }

  const serverItems = (upcoming || []).map((s, i) => ({
    label: s,
    key: `server-${i}`,
  }));

  const allUpcoming = [...serverItems, ...localUpcoming];
  const seen = new Set<string>();
  const dedupedUpcoming = allUpcoming.filter(({ label }) => {
    if (seen.has(label)) return false;
    seen.add(label);
    return true;
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">Дашборд</h1>
          {username && (
            <p className="text-muted-foreground text-sm">Привет, {username}!</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <StatCard
          icon={<PiggyBank className="w-5 h-5 text-primary" />}
          label="Вклады"
          value={isLoading ? null : (deposits?.length ?? 0)}
          ocid="dashboard.deposits.card"
        />
        <StatCard
          icon={<CreditCard className="w-5 h-5 text-warning" />}
          label="Кредиты"
          value={isLoading ? null : (credits?.length ?? 0)}
          ocid="dashboard.credits.card"
        />
        <StatCard
          icon={<Zap className="w-5 h-5 text-success" />}
          label="Услуги"
          value={isLoading ? null : (utilities?.length ?? 0)}
          ocid="dashboard.utilities.card"
        />
      </div>

      <div data-ocid="dashboard.section">
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle className="w-4 h-4 text-warning" />
          <h2 className="text-base font-semibold">Ближайшие платежи (4 дня)</h2>
        </div>

        {isLoading ? (
          <div
            className="flex flex-col gap-2"
            data-ocid="dashboard.loading_state"
          >
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16 rounded-xl bg-card" />
            ))}
          </div>
        ) : dedupedUpcoming.length === 0 ? (
          <div
            data-ocid="dashboard.empty_state"
            className="bg-card rounded-xl p-6 text-center"
          >
            <p className="text-muted-foreground text-sm">
              Нет предстоящих платежей в ближайшие 4 дня 🎉
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {dedupedUpcoming.map((item, i) => (
              <motion.div
                key={item.key}
                data-ocid={`dashboard.item.${i + 1}`}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-card rounded-xl p-4 flex items-start gap-3 border border-warning/30"
              >
                <Badge className="mt-0.5 shrink-0 bg-warning/20 text-warning border-warning/30 text-xs">
                  Скоро
                </Badge>
                <p className="text-sm text-foreground leading-snug">
                  {item.label}
                </p>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  ocid,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | null;
  ocid: string;
}) {
  return (
    <div
      data-ocid={ocid}
      className="bg-card rounded-xl p-3 flex flex-col gap-2"
    >
      {icon}
      <div>
        {value === null ? (
          <Skeleton className="h-6 w-8 bg-secondary" />
        ) : (
          <p className="text-xl font-bold">{value}</p>
        )}
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}
