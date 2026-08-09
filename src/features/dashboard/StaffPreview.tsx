import { staffDefinitions } from "@/content";
import { getInitialCandidateDefinitions } from "@/domain/services/scoutingService";
import { STAT_LABELS, type StatKey } from "@/domain/models/StaffStats";

const candidates = getInitialCandidateDefinitions(staffDefinitions);

export function StaffPreview() {
  return (
    <section className="staff-preview" aria-label="초기 직원 후보">
      <div className="staff-preview__heading">
        <span>SCOUT FILES</span>
        <strong>초기 후보 3명</strong>
      </div>
      <div className="staff-preview__cards">
        {candidates.map((staff, index) => (
          <article className="staff-mini-card" key={staff.id}>
            <span className={`staff-avatar staff-avatar--${index + 1}`} aria-hidden="true" />
            <div>
              <strong>{staff.name}</strong>
              <small>{staff.species} · 성장 방향 미정</small>
            </div>
            <dl>
              {Object.entries(staff.initialStats).map(([key, value]) => (
                <div key={key}>
                  <dt>{STAT_LABELS[key as StatKey]}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </article>
        ))}
      </div>
    </section>
  );
}
