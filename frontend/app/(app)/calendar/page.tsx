import dynamic from "next/dynamic";

const CalendarView = dynamic(() => import("@/components/CalendarView"), {
  ssr: false,
  loading: () => <p className="text-sm text-dim">Loading calendar…</p>,
});

export default function CalendarPage() {
  return (
    <div>
      <h1 className="mb-6 font-display text-[clamp(1.8rem,4vw,2.6rem)] font-semibold text-ink">
        Calendar
      </h1>
      <CalendarView />
    </div>
  );
}
