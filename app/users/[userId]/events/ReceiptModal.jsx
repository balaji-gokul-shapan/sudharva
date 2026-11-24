"use client";

import { useState } from "react";
import { Receipt, X } from "@phosphor-icons/react";
import { useLoginUserMetadata } from "../data/registerInfo";
import ReceiptPrinter from "@/components/animation/receipt-printer";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function ReceiptModal({
  merchant,
  order,
  date,
  items,
  tax,
  currency,
  participantName,
  participantPhone,
  participantCategory,
  baseAmt,
  totalAmount,
  isPremiumMember,
  paymentDate,
  referenceCode,
  hasOrderNotes,
  orderNotes,
}) {
  const [open, setOpen] = useState(false);
  const loginMetadata = useLoginUserMetadata();
  const instituteDiscount =
    loginMetadata?.is_institute_user &&
    loginMetadata?.is_promocode_discount_valid
      ? Math.max(Number(loginMetadata?.promocode_discounted_amount) || 0, 0)
      : 0;
  const instituteName = loginMetadata?.institute?.institute_name || "";

  return (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={() => setOpen(true)}
        className="min-h-11 gap-2 rounded-xl border-primary/20 px-4 font-semibold text-primary hover:border-primary/40 hover:bg-primary/5"
      >
        <Receipt size={18} />
        View receipt
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90dvh] w-[min(94vw,30rem)] max-w-none overflow-y-auto p-5 sm:p-6">
          <DialogHeader className="pr-8">
            <DialogTitle>Payment receipt</DialogTitle>
            <DialogDescription>
              Your payment receipt is ready to view or download.
            </DialogDescription>
          </DialogHeader>

          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close receipt"
            className="absolute right-4 top-4 inline-flex size-8 items-center justify-center rounded-full text-ink-soft transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X size={17} />
          </button>

          {open ? (
            <div className="mt-5">
              <ReceiptPrinter
                merchant={merchant}
                order={order}
                date={date}
                items={items}
                tax={tax}
                currency={currency}
                participantName={participantName}
                participantPhone={participantPhone}
                participantCategory={participantCategory}
                baseAmt={baseAmt}
                totalAmount={totalAmount}
                autoPrint={false}
                downloadOnly
                actionLabel="Download"
                isPremiumMember={isPremiumMember}
                paymentDate={paymentDate}
                referenceCode={referenceCode}
                hasOrderNotes={hasOrderNotes}
                orderNotes={orderNotes}
                instituteDiscount={instituteDiscount}
                instituteName={instituteName}
                className="mx-auto"
              />
            </div>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="rounded-xl"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
