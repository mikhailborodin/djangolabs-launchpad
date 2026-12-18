import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

interface BookingModalProps {
  bookingUrl: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function BookingModal({ bookingUrl, open, onOpenChange }: BookingModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[94dvh] w-[96vw] max-w-2xl flex-col gap-2 overflow-hidden rounded-2xl border-none bg-white p-0 text-black"
        aria-describedby={undefined}>
        <DialogTitle className="pl-5 pr-10 pt-4 text-xl font-bold">Обсудить проект</DialogTitle>
        <a className="mx-5 mb-1 self-start rounded-full bg-[#ff5300] px-4 py-2 text-sm font-semibold"
          href={bookingUrl} target="_blank" rel="noopener noreferrer">Записаться на звонок · 25 минут ↗</a>
        <iframe className="h-[min(64dvh,700px)] w-full" title="Обсуждение веб-проекта"
          src="https://tally.so/embed/Me5goA?alignLeft=1&hideTitle=1&transparentBackground=1" />
        <a className="px-5 pb-4 text-sm underline underline-offset-4" href="https://tally.so/r/Me5goA"
          target="_blank" rel="noopener noreferrer">Открыть форму в новой вкладке ↗</a>
      </DialogContent>
    </Dialog>
  );
}
