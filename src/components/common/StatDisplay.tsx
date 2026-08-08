import type { StaffStats } from "@/domain/models/StaffStats";
import { STAT_KEYS, STAT_LABELS } from "@/domain/models/StaffStats";

interface StatDisplayProps {
  base: StaffStats;
  effective?: StaffStats;
}

export function StatDisplay({ base, effective }: StatDisplayProps) {
  return (
    <dl className="stat-display">
      {STAT_KEYS.map((key) => (
        <div key={key}>
          <dt>{STAT_LABELS[key]}</dt>
          <dd>
            <span>{base[key]}</span>
            {effective && effective[key] !== base[key] ? <em>→ {effective[key]}</em> : null}
          </dd>
          <span className="stat-track" aria-hidden="true"><i style={{ width: `${base[key]}%` }} /></span>
        </div>
      ))}
    </dl>
  );
}
