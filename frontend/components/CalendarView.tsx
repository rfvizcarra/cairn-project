"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, dateFnsLocalizer, View } from "react-big-calendar";
import { format, parse, startOfWeek, getDay, startOfMonth, endOfMonth, addMonths, subMonths } from "date-fns";
import { enUS } from "date-fns/locale";
import { api } from "@/lib/api";

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 0 }),
  getDay,
  locales: { "en-US": enUS },
});

interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  type: "assignment" | "task" | "exam";
  assignment_id?: string;
  exam_id?: string;
  is_completed?: boolean;
  status?: string;
}

interface RBCEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  resource: CalendarEvent;
}

function toRBC(e: CalendarEvent): RBCEvent {
  const d = new Date(e.date + "T00:00:00");
  return { id: e.id, title: e.title, start: d, end: d, resource: e };
}

export default function CalendarView() {
  const router = useRouter();
  const [currentDate,  setCurrentDate]  = useState(new Date());
  const [events,       setEvents]       = useState<RBCEvent[]>([]);
  const [loadedRange,  setLoadedRange]  = useState("");

  const loadEvents = useCallback(async (date: Date) => {
    const start    = format(startOfMonth(subMonths(date, 1)), "yyyy-MM-dd");
    const end      = format(endOfMonth(addMonths(date, 1)),   "yyyy-MM-dd");
    const rangeKey = `${start}:${end}`;
    if (rangeKey === loadedRange) return;
    setLoadedRange(rangeKey);
    const raw = await api.get<CalendarEvent[]>(`/api/calendar?start=${start}&end=${end}`);
    setEvents(raw.map(toRBC));
  }, [loadedRange]);

  // Load on mount
  useState(() => { loadEvents(currentDate); });

  function handleNavigate(date: Date) {
    setCurrentDate(date);
    loadEvents(date);
  }

  function handleSelectEvent(event: RBCEvent) {
    const { type, exam_id, assignment_id } = event.resource;
    if (type === "exam" && exam_id) {
      router.push(`/exams/${exam_id}`);
    } else if (assignment_id) {
      router.push(`/assignments/${assignment_id}`);
    }
  }

  function eventStyleGetter(event: RBCEvent) {
    const { type, is_completed, status } = event.resource;
    const done = is_completed || status === "completed";

    // Spec colours
    let bg = "#EFF6FF", color = "#1D6FA8", border = "#BFDBFE"; // task (blue)
    if (type === "assignment") { bg = "#FEF3E2"; color = "#92520A"; border = "#F5C878"; }
    if (type === "exam")       { bg = "#FDF6E8"; color = "#B8862A"; border = "rgba(184,134,42,0.25)"; }

    return {
      style: {
        backgroundColor: done ? "#F4F3EF" : bg,
        color:           done ? "#6B6860" : color,
        border:          `1px solid ${done ? "#E4E2DC" : border}`,
        borderRadius:    "4px",
        fontSize:        "11px",
        padding:         "1px 5px",
        opacity:          done ? 0.7 : 1,
      },
    };
  }

  return (
    <div>
      {/* Legend */}
      <div className="mb-4 flex flex-wrap items-center gap-4 text-[11px] font-light text-dim">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-sm border border-[#F5C878] bg-[#FEF3E2]" />
          Assignment due
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-sm border border-[#BFDBFE] bg-[#EFF6FF]" />
          Task due
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-sm border border-[rgba(184,134,42,0.25)] bg-tint" />
          Exam / Test
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-sm border border-wire bg-lift" />
          Completed
        </span>
      </div>

      <div style={{ height: 680 }}>
        <Calendar
          localizer={localizer}
          events={events}
          date={currentDate}
          onNavigate={handleNavigate}
          view="month"
          onView={() => {}}
          views={["month"] as View[]}
          onSelectEvent={handleSelectEvent}
          eventPropGetter={eventStyleGetter}
          popup
        />
      </div>
    </div>
  );
}
