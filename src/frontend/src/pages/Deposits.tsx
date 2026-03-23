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
import { Loader2, PiggyBank } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import FAB from "../components/FAB";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useCreateDeposit, useGetUserDeposits } from "../hooks/useQueries";
import {
  dateToUnixMs,
  formatCurrency,
  formatDate,
  isEndDateWithin4Days,
} from "../lib/format";

export default function Deposits() {
  const { data: deposits, isLoading } = useGetUserDeposits();
  const { mutateAsync, isPending } = useCreateDeposit();
  const { identity } = useInternetIdentity();
  const [open, setOpen] = useState(false);

  const [form, setForm] = useState({
    bankName: "",
    amount: "",
    interestRate: "",
    startDate: "",
    endDate: "",
    notes: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identity) return;
    try {
      await mutateAsync({
        bankName: form.bankName,
        amount: Number.parseFloat(form.amount),
        interestRate: Number.parseFloat(form.interestRate),
        startDate: dateToUnixMs(form.startDate),
        endDate: dateToUnixMs(form.endDate),
        notes: form.notes || undefined,
        owner: identity.getPrincipal() as unknown as Principal,
      });
      toast.success("Вклад добавлен");
      setOpen(false);
      setForm({
        bankName: "",
        amount: "",
        interestRate: "",
        startDate: "",
        endDate: "",
        notes: "",
      });
    } catch {
      toast.error("Ошибка при добавлении вклада");
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-bold">Вклады</h1>

      {isLoading ? (
        <div data-ocid="deposits.loading_state" className="flex flex-col gap-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 rounded-xl bg-card" />
          ))}
        </div>
      ) : !deposits || deposits.length === 0 ? (
        <div
          data-ocid="deposits.empty_state"
          className="bg-card rounded-xl p-8 text-center flex flex-col items-center gap-3"
        >
          <PiggyBank className="w-12 h-12 text-muted-foreground" />
          <p className="text-muted-foreground">
            Нет вкладов. Нажмите + чтобы добавить.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <AnimatePresence>
            {deposits.map((d, i) => {
              const expiringSoon = isEndDateWithin4Days(d.endDate);
              return (
                <motion.div
                  key={`${d.bankName}-${Number(d.startDate)}`}
                  data-ocid={`deposits.item.${i + 1}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-card rounded-xl p-4 shadow-card"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-semibold text-foreground">
                        {d.bankName}
                      </p>
                      <p className="text-2xl font-bold text-primary">
                        {formatCurrency(d.amount)}
                      </p>
                    </div>
                    <span className="text-sm font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                      {d.interestRate}%
                    </span>
                  </div>
                  <div className="flex gap-4 text-xs text-muted-foreground mt-2">
                    <span>
                      Начало:{" "}
                      <span className="text-foreground">
                        {formatDate(d.startDate)}
                      </span>
                    </span>
                    <span>
                      Конец:{" "}
                      <span
                        className={
                          expiringSoon
                            ? "text-warning font-semibold"
                            : "text-foreground"
                        }
                      >
                        {formatDate(d.endDate)}
                        {expiringSoon ? " ⚠️" : ""}
                      </span>
                    </span>
                  </div>
                  {d.notes && (
                    <p className="text-xs text-muted-foreground mt-2">
                      {d.notes}
                    </p>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      <FAB onClick={() => setOpen(true)} label="Добавить вклад" />

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="bottom"
          className="bg-card rounded-t-2xl border-border px-4 pb-8 max-h-[90vh] overflow-y-auto"
        >
          <SheetHeader className="mb-4">
            <SheetTitle>Новый вклад</SheetTitle>
          </SheetHeader>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label>Название банка</Label>
              <Input
                data-ocid="deposits.bankName.input"
                required
                value={form.bankName}
                onChange={(e) =>
                  setForm((p) => ({ ...p, bankName: e.target.value }))
                }
                placeholder="Сбербанк"
                className="bg-secondary border-border h-11"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label>Сумма (₽)</Label>
                <Input
                  data-ocid="deposits.amount.input"
                  required
                  type="number"
                  value={form.amount}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, amount: e.target.value }))
                  }
                  placeholder="100000"
                  className="bg-secondary border-border h-11"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Ставка (%)</Label>
                <Input
                  data-ocid="deposits.rate.input"
                  required
                  type="number"
                  step="0.01"
                  value={form.interestRate}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, interestRate: e.target.value }))
                  }
                  placeholder="8.5"
                  className="bg-secondary border-border h-11"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label>Дата начала</Label>
                <Input
                  data-ocid="deposits.startDate.input"
                  required
                  type="date"
                  value={form.startDate}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, startDate: e.target.value }))
                  }
                  className="bg-secondary border-border h-11"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Дата окончания</Label>
                <Input
                  data-ocid="deposits.endDate.input"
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
                data-ocid="deposits.notes.textarea"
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
              data-ocid="deposits.submit_button"
              type="submit"
              disabled={isPending}
              className="h-12 bg-primary text-primary-foreground rounded-xl font-semibold"
            >
              {isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Добавить вклад
            </Button>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}
