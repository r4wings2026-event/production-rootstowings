"use client";

import * as React from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/FormInputs";
import type {
  RegistrationQuestion,
  RegistrationQuestionType,
} from "@/types/database";

export function QuestionBuilder({
  questions,
  onChange,
  disabled,
}: {
  questions: RegistrationQuestion[];
  onChange: (next: RegistrationQuestion[]) => void;
  disabled?: boolean;
}) {
  function addQuestion() {
    const id = `q_${Date.now().toString(36)}`;
    onChange([
      ...questions,
      {
        id,
        label: "",
        type: "text",
        required: false,
        options: [],
        help: "",
      },
    ]);
  }

  function updateAt(idx: number, patch: Partial<RegistrationQuestion>) {
    onChange(questions.map((q, i) => (i === idx ? { ...q, ...patch } : q)));
  }

  function removeAt(idx: number) {
    onChange(questions.filter((_, i) => i !== idx));
  }

  function move(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= questions.length) return;
    const copy = [...questions];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    onChange(copy);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-forest-deep">
            Custom Registration Questions
          </h3>
          <p className="text-xs text-muted">
            Add event-specific questions shown on the registration form.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          onClick={addQuestion}
        >
          <Plus className="h-4 w-4" />
          <span>Add Question</span>
        </Button>
      </div>

      {questions.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-sage/60 bg-paper/40 p-4 text-xs text-muted text-center">
          No custom questions yet. Standard fields (name, email, phone, attendee
          count) are always collected automatically.
        </p>
      ) : (
        <div className="space-y-3">
          {questions.map((q, idx) => (
            <div
              key={q.id}
              className="rounded-2xl border border-sage/45 bg-paper/50 p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Question {idx + 1}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={disabled || idx === 0}
                    onClick={() => move(idx, -1)}
                    aria-label="Move up"
                    className="rounded-lg p-1.5 text-muted hover:bg-white disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={disabled || idx === questions.length - 1}
                    onClick={() => move(idx, 1)}
                    aria-label="Move down"
                    className="rounded-lg p-1.5 text-muted hover:bg-white disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => removeAt(idx)}
                    aria-label="Delete question"
                    className="rounded-lg p-1.5 text-red-700 hover:bg-white disabled:opacity-35 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <Input
                    disabled={disabled}
                    placeholder="Question label (e.g., Any dietary notes?)"
                    value={q.label}
                    onChange={(e) => updateAt(idx, { label: e.target.value })}
                  />
                </div>
                <Select
                  disabled={disabled}
                  value={q.type}
                  onChange={(e) =>
                    updateAt(idx, {
                      type: e.target.value as RegistrationQuestionType,
                    })
                  }
                >
                  <option value="text">Short text</option>
                  <option value="textarea">Long text</option>
                  <option value="select">Dropdown select</option>
                  <option value="checkbox">Checkbox (Yes/No)</option>
                  <option value="number">Number</option>
                </Select>
              </div>

              {q.type === "select" ? (
                <Input
                  disabled={disabled}
                  placeholder="Options separated by commas (e.g., Morning, Afternoon)"
                  value={(q.options || []).join(", ")}
                  onChange={(e) =>
                    updateAt(idx, {
                      options: e.target.value
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                />
              ) : null}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <Input
                  disabled={disabled}
                  placeholder="Optional help text"
                  value={q.help || ""}
                  onChange={(e) => updateAt(idx, { help: e.target.value })}
                  className="sm:max-w-xs"
                />
                <label className="inline-flex items-center gap-2 text-xs font-medium text-charcoal cursor-pointer">
                  <input
                    type="checkbox"
                    disabled={disabled}
                    checked={q.required}
                    onChange={(e) =>
                      updateAt(idx, { required: e.target.checked })
                    }
                    className="h-4 w-4 rounded border-sage text-forest"
                  />
                  <span>Required field</span>
                </label>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
