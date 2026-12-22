import { applicationToRows } from "@/lib/apply/applicationDisplay";

/** The /apply answers for one lead, each under its question label. */
export default function ApplicationAnswers({
  application,
  submittedAt,
}: {
  application: unknown;
  submittedAt?: string | null;
}) {
  const rows = applicationToRows(application);

  if (rows.length === 0) {
    return <p className="text-sm text-[#6b6560]">No application answers saved.</p>;
  }

  return (
    <div className="max-w-3xl space-y-3">
      <p className="text-xs text-[#6b6560]">
        {submittedAt
          ? `Submitted ${new Date(submittedAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}`
          : "Didn't finish the form. These are the answers they gave."}
      </p>
      <dl className="space-y-3">
        {rows.map((row) => (
          <div key={row.key}>
            <dt className="text-xs font-medium text-[#6b6560]">{row.label}</dt>
            <dd className="text-sm text-[#1a1a18] whitespace-pre-wrap break-words">
              {row.value || <span className="text-[#b8b0a4]">(blank)</span>}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
