import { describe, expect, it } from "vitest";
import {
  applicationCell,
  applicationColumns,
  applicationToRows,
  deriveFunnelStage,
  isTestLead,
  questionLabel,
} from "../applicationDisplay";
import { FIT_STEP, QUESTIONS } from "@/content/apply/application";

const full = {
  fit: "results_gap",
  want_by_april: "Less second-guessing.",
  keeps_repeating: "I say yes to everything, then resent it.",
  budget: "yes",
  birth_date: "1988-03-14",
  birth_place: "Leeds",
  birth_time: "07:30",
};

describe("applicationToRows", () => {
  it("uses the live form's labels, in form order", () => {
    const rows = applicationToRows(full);
    expect(rows.map((r) => r.key)).toEqual(QUESTIONS.map((q) => q.id));
    for (const row of rows) {
      const q = QUESTIONS.find((x) => x.id === row.key)!;
      expect(row.label).toBe(questionLabel(q));
    }
    expect(rows.find((r) => r.key === "want_by_april")).toMatchObject({
      label: "What do you want to be different by April?",
      value: "Less second-guessing.",
    });
  });

  it("maps choice values to their option labels", () => {
    const rows = applicationToRows(full);
    const fitOption = FIT_STEP.fields[0].kind === "choice" ? FIT_STEP.fields[0].options[0] : null;
    expect(rows.find((r) => r.key === "fit")?.value).toBe(fitOption?.label);
    expect(rows.find((r) => r.key === "fit")?.value).toBe(
      "I've done the work, but my results aren't matching my expectations",
    );
    expect(rows.find((r) => r.key === "budget")?.value).toBe("Yes");
    expect(applicationToRows({ budget: "not_now" })[0].value).toBe("Not right now");
  });

  it("replaces {price} in the budget label", () => {
    const label = applicationToRows({ budget: "yes" })[0].label;
    expect(label).toContain("the price");
    expect(label).not.toContain("{price}");
  });

  it("keeps an unknown choice value as-is", () => {
    expect(applicationToRows({ fit: "retired_option" })[0].value).toBe("retired_option");
  });

  it("skips questions that weren't answered", () => {
    const { birth_time: _omit, ...rest } = full;
    void _omit;
    expect(applicationToRows(rest).map((r) => r.key)).not.toContain("birth_time");
  });

  it("keeps unknown keys from older form versions, after the known ones, with the raw key as label", () => {
    const rows = applicationToRows({ first_name: "Sam", fit: "discipline", extra: 3, nested: { a: 1 } });
    expect(rows.map((r) => r.key)).toEqual(["fit", "first_name", "extra", "nested"]);
    expect(rows[1]).toEqual({ key: "first_name", label: "first_name", value: "Sam" });
    expect(rows[2].value).toBe("3");
    expect(rows[3].value).toBe('{"a":1}');
  });

  it("returns [] for null, empty and non-object applications", () => {
    expect(applicationToRows(null)).toEqual([]);
    expect(applicationToRows(undefined)).toEqual([]);
    expect(applicationToRows({})).toEqual([]);
    expect(applicationToRows("oops")).toEqual([]);
    expect(applicationToRows(["a"])).toEqual([]);
  });
});

describe("applicationColumns / applicationCell", () => {
  it("lists every question, then unknown keys seen in any application", () => {
    const cols = applicationColumns([full, null, { first_name: "Sam" }, { first_name: "Al", city: "x" }]);
    expect(cols.slice(0, QUESTIONS.length).map((c) => c.key)).toEqual(QUESTIONS.map((q) => q.id));
    expect(cols.slice(QUESTIONS.length).map((c) => c.key)).toEqual(["first_name", "city"]);
  });

  it("gives the display value, or empty when missing", () => {
    expect(applicationCell(full, "budget")).toBe("Yes");
    expect(applicationCell(full, "first_name")).toBe("");
    expect(applicationCell(null, "fit")).toBe("");
  });
});

describe("deriveFunnelStage", () => {
  it("is null for a non-/apply lead", () => {
    expect(deriveFunnelStage({ experiment_id: null })).toBeNull();
  });
  it("is started for an /apply lead with email only", () => {
    expect(deriveFunnelStage({ experiment_id: "lp_r1" })).toBe("started");
    expect(deriveFunnelStage({}, ["lp_email_captured"])).toBe("started");
  });
  it("is applied from the event, the timestamp or the answers", () => {
    expect(deriveFunnelStage({ experiment_id: "lp_r1" }, ["lp_email_captured", "lp_application_submitted"])).toBe("applied");
    expect(deriveFunnelStage({ experiment_id: "lp_r1", application_submitted_at: "2026-12-01T00:00:00Z" })).toBe("applied");
    expect(deriveFunnelStage({ experiment_id: null, application: full })).toBe("applied");
  });
  it("is booked when a call was booked", () => {
    expect(deriveFunnelStage({ experiment_id: "lp_r1" }, ["lp_application_submitted", "lp_call_booked"])).toBe("booked");
  });
});

describe("isTestLead", () => {
  it("matches @example.com only", () => {
    expect(isTestLead("qa@example.com")).toBe(true);
    expect(isTestLead(" QA@Example.COM ")).toBe(true);
    expect(isTestLead("someone@example.com.au")).toBe(false);
    expect(isTestLead("me@notexample.org")).toBe(false);
    expect(isTestLead(null)).toBe(false);
  });
});
