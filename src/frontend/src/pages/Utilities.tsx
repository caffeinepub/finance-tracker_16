import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import type { Principal } from "@icp-sdk/core/principal";
import { CheckCircle2, Circle, Loader2, Zap } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { UtilityService } from "../backend.d";
import FAB from "../components/FAB";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useCreateUtilityService,
  useGetUserUtilityPayments,
  useGetUserUtilityServices,
  useRecordUtilityPayment,
} from "../hooks/useQueries";
import { formatCurrency, isDueWithin4Days } from "../lib/format";

export default function Utilities() {
  const { data: services, isLoading: loadingServices } =
    useGetUserUtilityServices();
  const { data: payments, isLoading: loadingPayments } =
    useGetUserUtilityPayments();
  const { mutateAsync: createService, isPending: creatingService } =
    useCreateUtilityService();
  const { mutateAsync: recordPayment, isPending: recordingPayment } =
    useRecordUtilityPayment();
  const { identity } = useInternetIdentity();
  const [open, setOpen] = useState(false);
  const [payingId, setPayingId] = useState<number | null>(null);

  const [form, setForm] = useState({
    name: "",
    monthlyAmount: "",
    dueDayOfMonth: "",
  });

  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  const isPaidThisMonth = (index: number): boolean => {
    if (!payments) return false;
    return payments.some(
      (p) =>
        Number(p.serviceId) === index &&
        Number(p.month) === currentMonth &&
        Number(p.year) === currentYear,
    );
  };

  const handleMarkPaid = async (service: UtilityService, index: number) => {
    if (!identity) return;
    setPayingId(index);
    try {
      await recordPayment({
        serviceId: BigInt(index),
        month: BigInt(currentMonth),
        year: BigInt(currentYear),
        amount: service.monthlyAmount,
        paymentDate: BigInt(Date.now()),
        owner: identity.getPrincipal() as unknown as Principal,
      });
      toast.success(`«${service.name}» отмечено как оплачено`);
    } catch {
      toast.error("Ошибка при отметке платежа");
    } finally {
      setPayingId(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identity) return;
    try {
      await createService({
        name: form.name,
        monthlyAmount: Number.parseFloat(form.monthlyAmount),
        dueDayOfMonth: BigInt(form.dueDayOfMonth),
        isActive: true,
        owner: identity.getPrincipal() as unknown as Principal,
      });
      toast.success("Услуга добавлена");
      setOpen(false);
      setForm({ name: "", monthlyAmount: "", dueDayOfMonth: "" });
    } catch {
      toast.error("Ошибка при добавлении услуги");
    }
  };

  const isLoading = loadingServices || loadingPayments;

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-bold">Коммунальные платежи</h1>

      {isLoading ? (
        <div
          data-ocid="utilities.loading_state"
          className="flex flex-col gap-3"
        >
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-20 rounded-xl bg-card" />
          ))}
        </div>
      ) : !services || services.length === 0 ? (
        <div
          data-ocid="utilities.empty_state"
          className="bg-card rounded-xl p-8 text-center flex flex-col items-center gap-3"
        >
          <Zap className="w-12 h-12 text-muted-foreground" />
          <p className="text-muted-foreground">
            Нет услуг. Нажмите + чтобы добавить.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <AnimatePresence>
            {services.map((s, i) => {
              const paid = isPaidThisMonth(i);
              const dueSoon = isDueWithin4Days(s.dueDayOfMonth);
              return (
                <motion.div
                  key={s.name}
                  data-ocid={`utilities.item.${i + 1}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-card rounded-xl p-4 shadow-card"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-foreground">
                          {s.name}
                        </p>
                        {dueSoon && !paid && (
                          <span className="text-xs text-warning">⚠️ Скоро</span>
                        )}
                      </div>
                      <div className="flex gap-3 text-xs text-muted-foreground mt-1">
                        <span>
                          Сумма:{" "}
                          <span className="text-foreground font-medium">
                            {formatCurrency(s.monthlyAmount)}
                          </span>
                        </span>
                        <span>
                          До {Number(s.dueDayOfMonth)}-го{" "}
                          {dueSoon && !paid && (
                            <span className="text-warning">⚠️</span>
                          )}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {paid ? (
                        <div
                          data-ocid={`utilities.success_state.${i + 1}`}
                          className="flex items-center gap-1 text-success text-sm font-medium"
                        >
                          <CheckCircle2 className="w-5 h-5" />
                          <span>Оплачено</span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          data-ocid={`utilities.toggle.${i + 1}`}
                          onClick={() => handleMarkPaid(s, i)}
                          disabled={payingId === i || recordingPayment}
                          className="flex items-center gap-1 text-muted-foreground text-sm hover:text-success transition-colors disabled:opacity-50"
                        >
                          {payingId === i ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                          ) : (
                            <Circle className="w-5 h-5" />
                          )}
                          <span>Оплатить</span>
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      <FAB onClick={() => setOpen(true)} label="Добавить услугу" />

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="bottom"
          className="bg-card rounded-t-2xl border-border px-4 pb-8"
        >
          <SheetHeader className="mb-4">
            <SheetTitle>Новая коммунальная услуга</SheetTitle>
          </SheetHeader>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label>Название услуги</Label>
              <Input
                data-ocid="utilities.name.input"
                required
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="Электроэнергия"
                className="bg-secondary border-border h-11"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label>Сумма в месяц (₽)</Label>
                <Input
                  data-ocid="utilities.amount.input"
                  required
                  type="number"
                  value={form.monthlyAmount}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, monthlyAmount: e.target.value }))
                  }
                  placeholder="3000"
                  className="bg-secondary border-border h-11"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>День оплаты (1-31)</Label>
                <Input
                  data-ocid="utilities.day.input"
                  required
                  type="number"
                  min="1"
                  max="31"
                  value={form.dueDayOfMonth}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, dueDayOfMonth: e.target.value }))
                  }
                  placeholder="25"
                  className="bg-secondary border-border h-11"
                />
              </div>
            </div>
            <Button
              data-ocid="utilities.submit_button"
              type="submit"
              disabled={creatingService}
              className="h-12 bg-primary text-primary-foreground rounded-xl font-semibold"
            >
              {creatingService ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Добавить услугу
            </Button>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}
