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
import { Textarea } from "@/components/ui/textarea";
import type { Principal } from "@icp-sdk/core/principal";
import { CreditCard, Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import FAB from "../components/FAB";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useCreateCredit, useGetUserCredits } from "../hooks/useQueries";
import {
  dateToUnixMs,
  formatCurrency,
  formatDate,
  isDueWithin4Days,
  isEndDateWithin4Days,
} from "../lib/format";

export default function Credits() {
  const { data: credits, isLoading } = useGetUserCredits();
  const { mutateAsync, isPending } = useCreateCredit();
  const { identity } = useInternetIdentity();
  const [open, setOpen] = useState(false);

  const [form, setForm] = useState({
    name: "",
    bankName: "",
    totalAmount: "",
    monthlyPayment: "",
    paymentDayOfMonth: "",
    endDate: "",
    notes: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identity) return;
    try {
      await mutateAsync({
        name: form.name,
        bankName: form.bankName,
        totalAmount: Number.parseFloat(form.totalAmount),
        monthlyPayment: Number.parseFloat(form.monthlyPayment),
        paymentDayOfMonth: BigInt(form.paymentDayOfMonth),
        endDate: dateToUnixMs(form.endDate),
        notes: form.notes || undefined,
        owner: identity.getPrincipal() as unknown as Principal,
      });
      toast.success("Кредит добавлен");
      setOpen(false);
      setForm({
        name: "",
        bankName: "",
        totalAmount: "",
        monthlyPayment: "",
        paymentDayOfMonth: "",
        endDate: "",
        notes: "",
      });
    } catch {
      toast.error("Ошибка при добавлении кредита");
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-bold">Кредиты и рассрочки</h1>

      {isLoading ? (
        <div data-ocid="credits.loading_state" className="flex flex-col gap-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28 rounded-xl bg-card" />
          ))}
        </div>
      ) : !credits || credits.length === 0 ? (
        <div
          data-ocid="credits.empty_state"
          className="bg-card rounded-xl p-8 text-center flex flex-col items-center gap-3"
        >
          <CreditCard className="w-12 h-12 text-muted-foreground" />
          <p className="text-muted-foreground">
            Нет кредитов. Нажмите + чтобы добавить.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <AnimatePresence>
            {credits.map((c, i) => {
              const dueSoon = isDueWithin4Days(c.paymentDayOfMonth);
              const endSoon = isEndDateWithin4Days(c.endDate);
              return (
                <motion.div
                  key={`${c.name}-${c.bankName}`}
                  data-ocid={`credits.item.${i + 1}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-card rounded-xl p-4 shadow-card"
                >
                  <div className="flex items-start justify-between mb-1">
                    <div>
                      <p className="font-semibold text-foreground">{c.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {c.bankName}
                      </p>
                    </div>
                    <p className="text-xl font-bold text-primary">
                      {formatCurrency(c.monthlyPayment)}
                      <span className="text-xs text-muted-foreground">
                        /мес
                      </span>
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs text-muted-foreground mt-2">
                    <span>
                      День платежа:{" "}
                      <span
                        className={
                          dueSoon
                            ? "text-warning font-semibold"
                            : "text-foreground"
                        }
                      >
                        {Number(c.paymentDayOfMonth)}-е
                        {dueSoon ? " ⚠️" : ""}
                      </span>
                    </span>
                    <span>
                      Общая сумма:{" "}
                      <span className="text-foreground">
                        {formatCurrency(c.totalAmount)}
                      </span>
                    </span>
                    <span>
                      Закрытие:{" "}
                      <span
                        className={
                          endSoon
                            ? "text-warning font-semibold"
                            : "text-foreground"
                        }
                      >
                        {formatDate(c.endDate)}
                        {endSoon ? " ⚠️" : ""}
                      </span>
                    </span>
                  </div>
                  {c.notes && (
                    <p className="text-xs text-muted-foreground mt-2">
                      {c.notes}
                    </p>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      <FAB onClick={() => setOpen(true)} label="Добавить кредит" />

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="bottom"
          className="bg-card rounded-t-2xl border-border px-4 pb-8 max-h-[90vh] overflow-y-auto"
        >
          <SheetHeader className="mb-4">
            <SheetTitle>Новый кредит / рассрочка</SheetTitle>
          </SheetHeader>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label>Название</Label>
              <Input
                data-ocid="credits.name.input"
                required
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="Ипотека"
                className="bg-secondary border-border h-11"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Банк</Label>
              <Input
                data-ocid="credits.bankName.input"
                required
                value={form.bankName}
                onChange={(e) =>
                  setForm((p) => ({ ...p, bankName: e.target.value }))
                }
                placeholder="ВТБ"
                className="bg-secondary border-border h-11"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label>Общая сумма (₽)</Label>
                <Input
                  data-ocid="credits.total.input"
                  required
                  type="number"
                  value={form.totalAmount}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, totalAmount: e.target.value }))
                  }
                  placeholder="500000"
                  className="bg-secondary border-border h-11"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Платёж/мес (₽)</Label>
                <Input
                  data-ocid="credits.monthly.input"
                  required
                  type="number"
                  value={form.monthlyPayment}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, monthlyPayment: e.target.value }))
                  }
                  placeholder="15000"
                  className="bg-secondary border-border h-11"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label>День платежа (1-31)</Label>
                <Input
                  data-ocid="credits.day.input"
                  required
                  type="number"
                  min="1"
                  max="31"
                  value={form.paymentDayOfMonth}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      paymentDayOfMonth: e.target.value,
                    }))
                  }
                  placeholder="15"
                  className="bg-secondary border-border h-11"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Дата окончания</Label>
                <Input
                  data-ocid="credits.endDate.input"
                  required
                  type="date"
                  value={form.endDate}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, endDate: e.target.value }))
                  }
                  className="bg-secondary border-border h-11"
                />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Примечания</Label>
              <Textarea
                data-ocid="credits.notes.textarea"
                value={form.notes}
                onChange={(e) =>
                  setForm((p) => ({ ...p, notes: e.target.value }))
                }
                placeholder="Необязательно"
                className="bg-secondary border-border resize-none"
                rows={2}
              />
            </div>
            <Button
              data-ocid="credits.submit_button"
              type="submit"
              disabled={isPending}
              className="h-12 bg-primary text-primary-foreground rounded-xl font-semibold"
            >
              {isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Добавить
            </Button>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}
