import { CalendarDays, Clock3 } from "lucide-react";
import type { TemplateOpeningHoursDay, TemplateTimeOff } from "../house-of-fades/config/template.types";

const weekdays: { key: string; label: string }[] = [
  { key: "monday", label: "Maandag" },
  { key: "tuesday", label: "Dinsdag" },
  { key: "wednesday", label: "Woensdag" },
  { key: "thursday", label: "Donderdag" },
  { key: "friday", label: "Vrijdag" },
  { key: "saturday", label: "Zaterdag" },
  { key: "sunday", label: "Zondag" },
];

function formatDate(value: string) {
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("nl-BE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatRange(item: TemplateTimeOff) {
  return item.startDate === item.endDate
    ? formatDate(item.startDate)
    : `${formatDate(item.startDate)} – ${formatDate(item.endDate)}`;
}

export default function OpeningHoursSection({
  openingHours,
  timeOff = [],
}: {
  openingHours?: Record<string, TemplateOpeningHoursDay | null> | null;
  timeOff?: TemplateTimeOff[];
}) {
  const hasSchedule = Boolean(openingHours && Object.keys(openingHours).length > 0);

  return (
    <section className="salon-hours-section" aria-label="Openingsuren en sluitingsdagen">
      <div className="salon-hours-inner">
        <div className="salon-hours-heading">
          <span className="salon-hours-kicker"><Clock3 size={14} /> PRAKTISCHE INFO</span>
          <h2>OPENINGSTIJDEN<span>.</span></h2>
          <p>Plan je bezoek op een moment dat voor jou past.</p>
        </div>

        <div className="salon-hours-details">
          <div className="salon-hours-card">
            <h3>OPENINGSTIJDEN</h3>
            {hasSchedule ? (
              <div className="salon-hours-list">
                {weekdays.map((day) => {
                  const hours = openingHours?.[day.key];
                  const closed = !hours || hours.closed || !hours.open || !hours.close;
                  return (
                    <div className="salon-hours-row" key={day.key}>
                      <span>{day.label}</span>
                      <strong className={closed ? "is-closed" : ""}>
                        {closed
                          ? "Gesloten"
                          : hours.breakEnabled && hours.breakStart && hours.breakEnd
                            ? `${hours.open} – ${hours.breakStart} · ${hours.breakEnd} – ${hours.close}`
                            : `${hours.open} – ${hours.close}`}
                      </strong>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="salon-hours-empty">De openingsuren zijn momenteel niet ingesteld.</p>
            )}
          </div>

          <div className="salon-hours-card salon-timeoff-card">
            <h3><CalendarDays size={16} /> VERLOF &amp; SLUITINGSDAGEN</h3>
            {timeOff.length > 0 ? (
              <div className="salon-timeoff-list">
                {timeOff.map((item, index) => (
                  <div className="salon-timeoff-row" key={`${item.startDate}-${item.endDate}-${index}`}>
                    <span>{formatRange(item)}</span>
                    <strong>Gesloten</strong>
                  </div>
                ))}
              </div>
            ) : (
              <p className="salon-hours-empty">Er zijn momenteel geen extra verlof- of sluitingsdagen ingepland.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
