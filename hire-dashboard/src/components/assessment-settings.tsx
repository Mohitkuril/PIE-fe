import { useId, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Save } from "lucide-react";
import { engineSettings } from "@pie/hire/utils/assessment-engine";
import { LANGUAGE_LIBRARY, LANGUAGE_CATEGORIES } from "@pie/hire/utils/language-library";
import { fnSaveEngineSettings } from "@pie/api-client";
import { Button, SearchInput } from "@pie/ui";

const selectCls = "mt-1 block h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground";
const numberCls = "mt-1 block h-10 w-28 rounded-lg border border-border bg-background px-3 text-sm tabular-nums text-foreground";

export function AssessmentSettings({ token, id, initial }: { token: string; id: string; initial: unknown }) {
  const uid = useId();
  const [settings, setSettings] = useState(() => engineSettings(initial));
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const save = useMutation({
    mutationFn: () => fnSaveEngineSettings({ data: { token, id, settings } }),
    onSuccess: () => toast.success("Assessment settings saved"),
    onError: (e: Error) => toast.error(e.message || "Couldn't save the assessment settings"),
  });
  const languages = LANGUAGE_LIBRARY.filter(
    (l) => (!category || l.categories.includes(category)) && l.name.toLowerCase().includes(search.toLowerCase()),
  );
  const numbers = [
    ["max_attempts", "Maximum attempts", 1, 10],
    ["retention_days", "Evidence retention (days)", 1, 90],
    ["gaze_duration_ms", "Sustained orientation threshold (ms)", 3000, 30000],
  ] as const;

  return (
    <div className="space-y-4 py-4">
      <h3 className="text-sm font-semibold">Languages and question variations</h3>
      <div className="flex flex-wrap gap-4">
        <label className="text-xs font-medium">
          Evaluation mode
          <select
            aria-label="Evaluation mode"
            className={selectCls}
            value={settings.coding_mode}
            onChange={(e) =>
              setSettings({
                ...settings,
                coding_mode: e.target.value as typeof settings.coding_mode,
                languages: e.target.value === "executable" ? ["javascript"] : settings.languages,
              })
            }
          >
            <option value="executable">Executable · JavaScript</option>
            <option value="editor">Editor / query review · no compiler</option>
          </select>
        </label>
        <label className="text-xs font-medium">
          Language policy
          <select
            aria-label="Language policy"
            className={selectCls}
            value={settings.language_choice}
            onChange={(e) =>
              setSettings({
                ...settings,
                language_choice: e.target.value as typeof settings.language_choice,
                languages: e.target.value === "required" ? settings.languages.slice(0, 1) : settings.languages,
              })
            }
          >
            <option value="required">One required language</option>
            <option value="candidate">Candidate chooses approved languages</option>
          </select>
        </label>
      </div>

      <fieldset className="space-y-2">
        <legend className="text-xs font-medium">
          Approved languages <span className="font-normal text-muted-foreground">({settings.languages.length} selected)</span>
        </legend>
        <div className="flex flex-wrap items-center gap-2">
          <SearchInput value={search} onChange={setSearch} label="Search assessment languages" placeholder="Search languages" compact className="sm:max-w-xs" />
          <select aria-label="Language category" className="h-9 rounded-lg border border-border bg-background px-3 text-sm text-foreground" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All categories</option>
            {LANGUAGE_CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className="grid max-h-56 grid-cols-1 gap-2 overflow-auto sm:grid-cols-2 lg:grid-cols-3">
          {languages.map((l) => (
            <label key={l.id} className="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                className="size-4 accent-primary"
                checked={settings.languages.includes(l.id)}
                disabled={settings.coding_mode === "executable" && l.mode !== "executable"}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    languages: e.target.checked
                      ? settings.language_choice === "required"
                        ? [l.id]
                        : [...settings.languages, l.id]
                      : settings.languages.filter((x) => x !== l.id),
                  })
                }
              />
              <span>
                {l.name}
                <small className="block text-muted-foreground">
                  {l.version ?? (l.mode === "query" ? "Query review · evaluator unavailable" : "Editor only · execution unavailable")}
                </small>
              </span>
            </label>
          ))}
          {!languages.length && <p className="text-xs text-muted-foreground sm:col-span-2 lg:col-span-3">No language matches. Clear the search or pick another category.</p>}
        </div>
      </fieldset>

      <div className="flex flex-wrap gap-4 text-xs">
        <label className="flex items-center gap-2">
          <input type="checkbox" className="size-4 accent-primary" checked={settings.unique_questions} onChange={(e) => setSettings({ ...settings, unique_questions: e.target.checked })} />
          Restrict question reuse
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" className="size-4 accent-primary" checked={settings.randomize} onChange={(e) => setSettings({ ...settings, randomize: e.target.checked })} />
          Randomize JD skill order
        </label>
      </div>

      <div className="flex flex-wrap gap-4">
        {numbers.map(([key, label, min, max]) => (
          <label key={key} className="text-xs font-medium" htmlFor={`${uid}-${key}`}>
            {label}
            <input
              id={`${uid}-${key}`}
              type="number"
              min={min}
              max={max}
              className={numberCls}
              value={settings[key]}
              onChange={(e) => setSettings({ ...settings, [key]: Number(e.target.value) })}
            />
            <span className="mt-0.5 block text-xs font-normal text-muted-foreground">{min} to {max}</span>
          </label>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button compact size="sm" write loading={save.isPending} disabled={!settings.languages.length} onClick={() => save.mutate()}>
          {!save.isPending && <Save aria-hidden="true" />} Save assessment settings
        </Button>
        {!settings.languages.length && <span className="text-xs text-muted-foreground">Select at least one language to save.</span>}
      </div>
    </div>
  );
}
