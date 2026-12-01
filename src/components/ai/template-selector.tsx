
"use client";

import { useEffect, useState } from "react";

type TemplateMode = "auto" | "preset" | "custom" | "none";

type PresetTemplate = {
  id: string;
  name: string;
  description: string;
  category: string;
};

type CustomTemplate = {
  id: string;
  name: string;
  description: string;
  category: string;
};

type Props = {
  mode: TemplateMode;
  onModeChange: (mode: TemplateMode) => void;
  templateIds: string[];
  onTemplateIdsChange: (ids: string[]) => void;
  customTemplateId: string | null;
  onCustomTemplateIdChange: (id: string | null) => void;
};

export function TemplateSelector({
  mode,
  onModeChange,
  templateIds,
  onTemplateIdsChange,
  customTemplateId,
  onCustomTemplateIdChange,
}: Props) {
  const [presets, setPresets] = useState<PresetTemplate[]>([]);
  const [customTemplates, setCustomTemplates] = useState<CustomTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadTemplates() {
      try {
        const response = await fetch("/api/ai/templates");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Could not load templates.");
        }

        if (!active) return;

        setPresets(data.presets ?? []);
        setCustomTemplates(data.customTemplates ?? []);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load templates."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadTemplates();

    return () => {
      active = false;
    };
  }, []);

  function togglePreset(id: string) {
    if (templateIds.includes(id)) {
      onTemplateIdsChange(templateIds.filter((item) => item !== id));
      return;
    }

    if (templateIds.length >= 3) {
      setError("You can combine a maximum of three preset templates.");
      return;
    }

    setError("");
    onTemplateIdsChange([...templateIds, id]);
  }

  const modes: {
    value: TemplateMode;
    label: string;
    description: string;
  }[] = [
    {
      value: "auto",
      label: "Automatic",
      description: "AI chooses a suitable template for your content.",
    },
    {
      value: "preset",
      label: "Preset templates",
      description: "Choose and combine up to three templates.",
    },
    {
      value: "custom",
      label: "My custom template",
      description: "Use one of your own saved templates.",
    },
    {
      value: "none",
      label: "No template",
      description: "Explain the content using general AI instructions.",
    },
  ];

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-foreground">
          Explanation Style
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Decide how AI should organize and explain your material.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {modes.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => {
              onModeChange(item.value);
              setError("");
            }}
            className={`rounded-xl border p-4 text-left transition ${
              mode === item.value
                ? "border-[#762B3D] bg-[#FCE9ED]"
                : "border-[#E7D4DA] bg-white hover:border-[#DCA2AE]"
            }`}
          >
            <span className="block font-semibold text-foreground">
              {item.label}
            </span>
            <span className="mt-1 block text-sm text-gray-500">
              {item.description}
            </span>
          </button>
        ))}
      </div>

      {loading && (
        <p className="text-sm text-gray-500">Loading your templates...</p>
      )}

      {!loading && mode === "preset" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-medium text-foreground">
              Choose preset templates
            </h3>
            <span className="text-xs text-gray-500">
              {templateIds.length}/3 selected
            </span>
          </div>

          {presets.length === 0 ? (
            <p className="text-sm text-gray-500">
              No preset templates were returned by the API.
            </p>
          ) : (
            <div className="grid max-h-80 gap-2 overflow-y-auto sm:grid-cols-2">
              {presets.map((template) => {
                const selected = templateIds.includes(template.id);

                return (
                  <button
                    key={template.id}
                    type="button"
                    onClick={() => togglePreset(template.id)}
                    className={`rounded-lg border p-3 text-left ${
                      selected
                        ? "border-[#762B3D] bg-[#FCE9ED]"
                        : "border-[#E7D4DA] bg-white"
                    }`}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-medium text-foreground">
                        {template.name}
                      </span>
                      <span className="text-xs text-[#762B3D]">
                        {selected ? "Selected" : "Select"}
                      </span>
                    </span>
                    <span className="mt-1 block text-xs text-gray-500">
                      {template.category}
                    </span>
                    <span className="mt-2 block text-sm text-gray-600">
                      {template.description}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {!loading && mode === "custom" && (
        <div className="space-y-2">
          <label
            htmlFor="custom-template"
            className="text-sm font-medium text-foreground"
          >
            Select your custom template
          </label>

          <select
            id="custom-template"
            value={customTemplateId ?? ""}
            onChange={(event) =>
              onCustomTemplateIdChange(event.target.value || null)
            }
            className="w-full rounded-xl border border-[#E7D4DA] bg-white p-3 text-sm text-foreground outline-none focus:border-[#762B3D]"
          >
            <option value="">Choose a template</option>
            {customTemplates.map((template) => (
              <option key={template.id} value={template.id}>
                {template.name}
              </option>
            ))}
          </select>

          {customTemplates.length === 0 && (
            <p className="text-sm text-gray-500">
              You haven&apos;t  created any custom templates yet.
            </p>
          )}
        </div>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}
    </section>
  );
}
