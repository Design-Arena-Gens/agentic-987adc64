"use client";

import { useMemo, useState } from "react";
import {
  ArrowPathIcon,
  BoltIcon,
  CheckCircleIcon,
  ClockIcon,
  FireIcon,
  HeartIcon,
  PlusIcon,
  SparklesIcon,
  TrophyIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { ArrowLongRightIcon } from "@heroicons/react/24/solid";
import clsx from "clsx";

type Intensity = "light" | "moderate" | "intense";

type Exercise = {
  id: string;
  name: string;
  muscleGroup: string;
  sets: number;
  reps: string;
  intensity: Intensity;
  equipment?: string;
  notes?: string;
  durationMinutes?: number;
};

type DayStatus = "planned" | "complete" | "rest";

type DayPlan = {
  id: string;
  day: string;
  focus: string;
  status: DayStatus;
  tip: string;
  readiness: number;
  exercises: Exercise[];
};

type QuickTemplate = {
  id: string;
  label: string;
  focus: string;
  items: Omit<Exercise, "id">[];
};

const defaultWeekPlan: DayPlan[] = [
  {
    id: "mon",
    day: "Mon",
    focus: "Lower Strength",
    status: "planned",
    tip: "Prime hips and core to keep your squats crisp.",
    readiness: 72,
    exercises: [
      {
        id: "mon-1",
        name: "Back Squat",
        muscleGroup: "Legs",
        sets: 4,
        reps: "6-8",
        intensity: "intense",
        equipment: "Barbell",
        notes: "Pause for 1s at the bottom.",
      },
      {
        id: "mon-2",
        name: "Romanian Deadlift",
        muscleGroup: "Posterior chain",
        sets: 3,
        reps: "8",
        intensity: "moderate",
        equipment: "Dumbbells",
      },
      {
        id: "mon-3",
        name: "Walking Lunges",
        muscleGroup: "Legs",
        sets: 3,
        reps: "12 steps",
        intensity: "moderate",
        equipment: "Bodyweight",
        notes: "Add load only if RPE < 8.",
      },
    ],
  },
  {
    id: "tue",
    day: "Tue",
    focus: "Mobility + Cardio",
    status: "planned",
    tip: "Stay light today, focus on range of motion.",
    readiness: 88,
    exercises: [
      {
        id: "tue-1",
        name: "Zone 2 Run",
        muscleGroup: "Cardio",
        sets: 1,
        reps: "25 min",
        intensity: "moderate",
        durationMinutes: 25,
        notes: "Keep HR between 130-140 bpm.",
      },
      {
        id: "tue-2",
        name: "Thoracic Flow",
        muscleGroup: "Mobility",
        sets: 2,
        reps: "6 moves",
        intensity: "light",
        notes: "Hold each move 30s.",
      },
    ],
  },
  {
    id: "wed",
    day: "Wed",
    focus: "Upper Push",
    status: "planned",
    tip: "Increase load +2.5kg on your bench set.",
    readiness: 80,
    exercises: [
      {
        id: "wed-1",
        name: "Bench Press",
        muscleGroup: "Chest",
        sets: 5,
        reps: "5",
        intensity: "intense",
        equipment: "Barbell",
        notes: "Last set AMRAP @ RPE 9.",
      },
      {
        id: "wed-2",
        name: "Incline DB Press",
        muscleGroup: "Chest",
        sets: 3,
        reps: "10",
        intensity: "moderate",
      },
      {
        id: "wed-3",
        name: "Single Arm Landmine Press",
        muscleGroup: "Shoulders",
        sets: 3,
        reps: "12 / arm",
        intensity: "moderate",
      },
    ],
  },
  {
    id: "thu",
    day: "Thu",
    focus: "Active Recovery",
    status: "rest",
    tip: "10k steps and deep breathing, you're rebuilding.",
    readiness: 94,
    exercises: [
      {
        id: "thu-1",
        name: "Guided Mobility Flow",
        muscleGroup: "Mobility",
        sets: 1,
        reps: "20 min",
        intensity: "light",
      },
    ],
  },
  {
    id: "fri",
    day: "Fri",
    focus: "Posterior Chain",
    status: "planned",
    tip: "Brace hard, tempo 3-1-1 on each rep.",
    readiness: 68,
    exercises: [
      {
        id: "fri-1",
        name: "Deadlift",
        muscleGroup: "Back",
        sets: 4,
        reps: "5",
        intensity: "intense",
        equipment: "Barbell",
      },
      {
        id: "fri-2",
        name: "Chest Supported Row",
        muscleGroup: "Back",
        sets: 3,
        reps: "10",
        intensity: "moderate",
      },
      {
        id: "fri-3",
        name: "Face Pulls",
        muscleGroup: "Shoulders",
        sets: 3,
        reps: "15",
        intensity: "light",
      },
    ],
  },
  {
    id: "sat",
    day: "Sat",
    focus: "Conditioning Circuit",
    status: "planned",
    tip: "Push pace but stay smooth on transitions.",
    readiness: 77,
    exercises: [
      {
        id: "sat-1",
        name: "Assault Bike Intervals",
        muscleGroup: "Cardio",
        sets: 6,
        reps: "45/15",
        intensity: "intense",
      },
      {
        id: "sat-2",
        name: "Kettlebell Swings",
        muscleGroup: "Power",
        sets: 4,
        reps: "20",
        intensity: "moderate",
      },
    ],
  },
  {
    id: "sun",
    day: "Sun",
    focus: "Rest & Reset",
    status: "rest",
    tip: "Prep groceries + stretch hamstrings 5 min.",
    readiness: 91,
    exercises: [],
  },
];

const quickTemplates: QuickTemplate[] = [
  {
    id: "push-power",
    label: "Push Power",
    focus: "Upper Push",
    items: [
      {
        name: "Dumbbell Shoulder Press",
        muscleGroup: "Shoulders",
        sets: 4,
        reps: "8",
        intensity: "moderate",
        equipment: "Dumbbells",
      },
      {
        name: "Push Ups",
        muscleGroup: "Chest",
        sets: 3,
        reps: "20",
        intensity: "moderate",
      },
      {
        name: "Triceps Rope Pressdown",
        muscleGroup: "Arms",
        sets: 3,
        reps: "12",
        intensity: "light",
      },
    ],
  },
  {
    id: "legs-volume",
    label: "Legs Volume",
    focus: "Lower Strength",
    items: [
      {
        name: "Front Squat",
        muscleGroup: "Legs",
        sets: 4,
        reps: "6",
        intensity: "intense",
      },
      {
        name: "Leg Press",
        muscleGroup: "Legs",
        sets: 3,
        reps: "12",
        intensity: "moderate",
      },
      {
        name: "Standing Calf Raise",
        muscleGroup: "Calves",
        sets: 4,
        reps: "15",
        intensity: "light",
      },
    ],
  },
  {
    id: "engine-day",
    label: "Engine Builder",
    focus: "Conditioning",
    items: [
      {
        name: "Row Erg Intervals",
        muscleGroup: "Cardio",
        sets: 5,
        reps: "3 min @ 80%",
        intensity: "intense",
      },
      {
        name: "Bear Crawl",
        muscleGroup: "Core",
        sets: 3,
        reps: "20m",
        intensity: "moderate",
      },
    ],
  },
];

const intensityTheme: Record<Intensity, string> = {
  light:
    "bg-lime-100 text-lime-700 ring-1 ring-inset ring-lime-200 dark:bg-lime-900/30 dark:text-lime-200 dark:ring-lime-700/60",
  moderate:
    "bg-sky-100 text-sky-700 ring-1 ring-inset ring-sky-200 dark:bg-sky-900/30 dark:text-sky-200 dark:ring-sky-800/60",
  intense:
    "bg-rose-100 text-rose-700 ring-1 ring-inset ring-rose-200 dark:bg-rose-900/30 dark:text-rose-200 dark:ring-rose-800/60",
};

const statusTheme: Record<DayStatus, string> = {
  planned: "bg-white/70 text-zinc-900 dark:bg-zinc-900/60 dark:text-zinc-100",
  complete:
    "bg-emerald-500 text-white dark:bg-emerald-400 dark:text-emerald-950",
  rest:
    "bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-200",
};

type ExerciseDraft = {
  name: string;
  muscleGroup: string;
  sets: number;
  reps: string;
  intensity: Intensity;
  equipment?: string;
  notes?: string;
};

const defaultDraft: ExerciseDraft = {
  name: "",
  muscleGroup: "",
  sets: 3,
  reps: "10",
  intensity: "moderate",
  equipment: "",
  notes: "",
};

const muscleGroups = [
  "Chest",
  "Back",
  "Legs",
  "Shoulders",
  "Arms",
  "Core",
  "Cardio",
  "Mobility",
  "Power",
  "Posterior chain",
];

function getWeekRange(): string {
  const today = new Date();
  const day = today.getDay();
  const diffToMonday = ((day + 6) % 7) * -1;
  const monday = new Date(today);
  monday.setDate(today.getDate() + diffToMonday);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  const formatter = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  });
  return `${formatter.format(monday)} – ${formatter.format(sunday)}`;
}

function intensityLabel(intensity: Intensity): string {
  if (intensity === "light") return "Light";
  if (intensity === "moderate") return "Moderate";
  return "High effort";
}

function useWeeklyStats(plan: DayPlan[]) {
  return useMemo(() => {
    const completed = plan.filter((day) => day.status === "complete").length;
    const sessions = plan.filter(
      (day) => day.status !== "rest" && day.exercises.length > 0,
    ).length;
    const totalExercises = plan.reduce(
      (count, day) => count + day.exercises.length,
      0,
    );
    const avgReadiness =
      Math.round(
        plan.reduce((sum, day) => sum + day.readiness, 0) / plan.length,
      ) || 0;

    return {
      completed,
      sessions,
      totalExercises,
      avgReadiness,
    };
  }, [plan]);
}

function DaySelector({
  plan,
  activeDayId,
  onSelect,
}: {
  plan: DayPlan[];
  activeDayId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2">
      {plan.map((day) => (
        <button
          key={day.id}
          type="button"
          onClick={() => onSelect(day.id)}
          className={clsx(
            "min-w-[88px] flex-1 rounded-2xl border border-white/20 bg-white/60 p-3 text-left backdrop-blur transition hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-zinc-800/80 dark:bg-zinc-900/50",
            activeDayId === day.id &&
              "ring-2 ring-emerald-500 ring-offset-2 ring-offset-emerald-100 dark:ring-offset-zinc-900",
          )}
        >
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            <span>{day.day}</span>
            <span className="text-[10px]">{day.readiness}%</span>
          </div>
          <p className="mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {day.focus}
          </p>
          <span
            className={clsx(
              "mt-3 inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-medium uppercase tracking-tight",
              statusTheme[day.status],
            )}
          >
            {day.status === "planned" && (
              <>
                <ClockIcon className="h-3 w-3" />
                Planned
              </>
            )}
            {day.status === "complete" && (
              <>
                <CheckCircleIcon className="h-3 w-3" />
                Done
              </>
            )}
            {day.status === "rest" && (
              <>
                <HeartIcon className="h-3 w-3" />
                Recovery
              </>
            )}
          </span>
        </button>
      ))}
    </div>
  );
}

function ExerciseCard({
  exercise,
}: {
  exercise: Exercise;
}) {
  return (
    <div className="rounded-2xl border border-white/30 bg-white/70 p-4 shadow-sm backdrop-blur dark:border-zinc-800/80 dark:bg-zinc-900/50">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            {exercise.name}
          </h3>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            {exercise.muscleGroup}
          </p>
        </div>
        <span
          className={clsx(
            "inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold uppercase tracking-tight",
            intensityTheme[exercise.intensity],
          )}
        >
          <FireIcon className="h-3 w-3" />
          {intensityLabel(exercise.intensity)}
        </span>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400">
        <span className="inline-flex items-center gap-1 rounded-lg bg-zinc-900/5 px-2 py-1 dark:bg-zinc-100/10">
          <BoltIcon className="h-4 w-4" />
          {exercise.sets} sets · {exercise.reps}
        </span>
        {exercise.durationMinutes && (
          <span className="rounded-lg bg-zinc-900/5 px-2 py-1 dark:bg-zinc-100/10">
            {exercise.durationMinutes} min
          </span>
        )}
        {exercise.equipment && (
          <span className="rounded-lg bg-zinc-900/5 px-2 py-1 dark:bg-zinc-100/10">
            {exercise.equipment}
          </span>
        )}
      </div>
      {exercise.notes && (
        <p className="mt-3 rounded-xl bg-emerald-500/10 p-3 text-sm text-emerald-900/70 dark:bg-emerald-500/10 dark:text-emerald-100">
          {exercise.notes}
        </p>
      )}
    </div>
  );
}

function AddExerciseSheet({
  day,
  open,
  onClose,
  onSave,
}: {
  day: DayPlan;
  open: boolean;
  onClose: () => void;
  onSave: (exercise: Exercise) => void;
}) {
  const [draft, setDraft] = useState<ExerciseDraft>(defaultDraft);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setDraft(defaultDraft);
    setError(null);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.name.trim()) {
      setError("Give the exercise a name.");
      return;
    }
    if (!draft.muscleGroup.trim()) {
      setError("Select the primary muscle group.");
      return;
    }

    const newExercise: Exercise = {
      ...draft,
      id: `custom-${Date.now()}`,
      name: draft.name.trim(),
      muscleGroup: draft.muscleGroup.trim(),
      equipment: draft.equipment?.trim() || undefined,
      notes: draft.notes?.trim() || undefined,
    };

    onSave(newExercise);
    reset();
    onClose();
  };

  const handleTemplate = (template: QuickTemplate) => {
    template.items.forEach((item, index) => {
      const exercise: Exercise = {
        ...item,
        id: `template-${template.id}-${index}-${Date.now()}`,
      };
      onSave(exercise);
    });
    onClose();
    reset();
  };

  const isRestDay = day.status === "rest";

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 flex flex-col justify-end bg-black/40 backdrop-blur-sm">
      <button
        type="button"
        className="flex-1"
        aria-label="Close"
        onClick={() => {
          reset();
          onClose();
        }}
      />
      <div className="relative rounded-t-3xl bg-white p-6 shadow-xl dark:bg-zinc-900">
        <div className="absolute inset-x-0 top-2 mx-auto h-1 w-12 rounded-full bg-zinc-300" />
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-emerald-500">
              Add to {day.day}
            </p>
            <h2 className="mt-1 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              {day.focus}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              reset();
              onClose();
            }}
            className="rounded-full p-2 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:hover:bg-zinc-800"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        {isRestDay && (
          <div className="mt-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-800 dark:text-emerald-100">
            Your recovery day stays sacred. Add mobility or breathwork instead
            of heavy lifts.
          </div>
        )}

        <div className="mt-6">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Quick templates
          </h3>
          <div className="mt-3 flex gap-3 overflow-x-auto pb-2">
            {quickTemplates.map((template) => (
              <button
                key={template.id}
                type="button"
                onClick={() => handleTemplate(template)}
                className="flex min-w-[160px] flex-col gap-1 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-left text-sm text-emerald-700 hover:border-emerald-500/40 hover:bg-emerald-500/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-emerald-400/20 dark:bg-emerald-500/10 dark:text-emerald-200"
              >
                <span className="text-xs uppercase tracking-tight text-emerald-500">
                  {template.focus}
                </span>
                <span className="font-semibold">{template.label}</span>
                <span className="text-xs text-emerald-400">
                  {template.items.length} exercises
                </span>
              </button>
            ))}
          </div>
        </div>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label
              htmlFor="name"
              className="text-xs font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400"
            >
              Exercise
            </label>
            <input
              id="name"
              name="name"
              value={draft.name}
              onChange={(event) =>
                setDraft((previous) => ({
                  ...previous,
                  name: event.target.value,
                }))
              }
              placeholder="e.g. Bulgarian Split Squat"
              className="mt-2 w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 dark:border-zinc-800 dark:bg-zinc-900"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="muscleGroup"
                className="text-xs font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400"
              >
                Muscle group
              </label>
              <select
                id="muscleGroup"
                name="muscleGroup"
                value={draft.muscleGroup}
                onChange={(event) =>
                  setDraft((previous) => ({
                    ...previous,
                    muscleGroup: event.target.value,
                  }))
                }
                className="mt-2 w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 dark:border-zinc-800 dark:bg-zinc-900"
              >
                <option value="">Select</option>
                {muscleGroups.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="equipment"
                className="text-xs font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400"
              >
                Equipment
              </label>
              <input
                id="equipment"
                name="equipment"
                value={draft.equipment}
                onChange={(event) =>
                  setDraft((previous) => ({
                    ...previous,
                    equipment: event.target.value,
                  }))
                }
                placeholder="Optional"
                className="mt-2 w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 dark:border-zinc-800 dark:bg-zinc-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="sets"
                className="text-xs font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400"
              >
                Sets
              </label>
              <input
                id="sets"
                name="sets"
                type="number"
                min={1}
                max={10}
                value={draft.sets}
                onChange={(event) =>
                  setDraft((previous) => ({
                    ...previous,
                    sets: Number.parseInt(event.target.value, 10) || 1,
                  }))
                }
                className="mt-2 w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 dark:border-zinc-800 dark:bg-zinc-900"
              />
            </div>
            <div className="col-span-2">
              <label
                htmlFor="reps"
                className="text-xs font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400"
              >
                Reps / Duration
              </label>
              <input
                id="reps"
                name="reps"
                value={draft.reps}
                onChange={(event) =>
                  setDraft((previous) => ({
                    ...previous,
                    reps: event.target.value,
                  }))
                }
                placeholder="e.g. 12, or 30s"
                className="mt-2 w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 dark:border-zinc-800 dark:bg-zinc-900"
              />
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
              Intensity
            </p>
            <div className="mt-2 flex gap-2">
              {(["light", "moderate", "intense"] satisfies Intensity[]).map(
                (value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() =>
                      setDraft((previous) => ({
                        ...previous,
                        intensity: value,
                      }))
                    }
                    className={clsx(
                      "flex-1 rounded-2xl border px-3 py-2 text-sm font-semibold capitalize transition",
                      draft.intensity === value
                        ? "border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300"
                        : "border-zinc-200 bg-white text-zinc-500 hover:border-emerald-300 hover:text-emerald-500 dark:border-zinc-800 dark:bg-zinc-900",
                    )}
                  >
                    {value}
                  </button>
                ),
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="notes"
              className="text-xs font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400"
            >
              Coach notes
            </label>
            <textarea
              id="notes"
              name="notes"
              value={draft.notes}
              onChange={(event) =>
                setDraft((previous) => ({
                  ...previous,
                  notes: event.target.value,
                }))
              }
              className="mt-2 h-20 w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 dark:border-zinc-800 dark:bg-zinc-900"
              placeholder="Add tempo, RPE, or movement cues."
            />
          </div>

          {error && (
            <p className="text-sm font-medium text-rose-500" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-2xl bg-emerald-500 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-500/40 transition hover:bg-emerald-600 active:translate-y-[1px]"
          >
            Save exercise
          </button>
        </form>
      </div>
    </div>
  );
}

function WeeklyHeader({ stats }: { stats: ReturnType<typeof useWeeklyStats> }) {
  return (
    <header className="rounded-3xl border border-white/40 bg-white/70 p-5 shadow-sm backdrop-blur-lg dark:border-zinc-800/80 dark:bg-zinc-900/70">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-emerald-500">
            Pulse Planner
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
            Weekly Training Flow
          </h1>
        </div>
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-300">
          <SparklesIcon className="h-6 w-6" />
        </span>
      </div>
      <div className="mt-5 grid grid-cols-3 gap-3 text-sm">
        <div className="rounded-2xl bg-emerald-500/10 p-3 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-200">
          <p className="text-xs uppercase tracking-wide">Completed</p>
          <p className="mt-1 text-xl font-semibold">{stats.completed}</p>
        </div>
        <div className="rounded-2xl bg-zinc-900/5 p-3 text-zinc-700 dark:bg-white/5 dark:text-zinc-200">
          <p className="text-xs uppercase tracking-wide">Sessions</p>
          <p className="mt-1 text-xl font-semibold">{stats.sessions}</p>
        </div>
        <div className="rounded-2xl bg-zinc-900/5 p-3 text-zinc-700 dark:bg-white/5 dark:text-zinc-200">
          <p className="text-xs uppercase tracking-wide">Avg Readiness</p>
          <p className="mt-1 text-xl font-semibold">{stats.avgReadiness}%</p>
        </div>
      </div>
    </header>
  );
}

function DayDetail({
  day,
  onToggleStatus,
}: {
  day: DayPlan;
  onToggleStatus: (status: DayStatus) => void;
}) {
  const statusActions: Record<DayStatus, { label: string; next: DayStatus }> = {
    planned: {
      label: "Mark completed",
      next: "complete",
    },
    complete: {
      label: "Reset to planned",
      next: "planned",
    },
    rest: {
      label: "Log light session",
      next: "planned",
    },
  };
  const action = statusActions[day.status];

  return (
    <section className="rounded-3xl border border-white/40 bg-white/80 p-5 shadow-sm backdrop-blur dark:border-zinc-800/80 dark:bg-zinc-900/70">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-zinc-500 dark:text-zinc-400">
            {getWeekRange()}
          </p>
          <h2 className="mt-1 text-xl font-semibold text-zinc-900 dark:text-zinc-100">
            {day.day} · {day.focus}
          </h2>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
            {day.tip}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onToggleStatus(action.next)}
          className={clsx(
            "inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-tight shadow transition focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500",
            day.status === "complete"
              ? "bg-emerald-500 text-white hover:bg-emerald-600"
              : "bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-white/10",
          )}
        >
          {day.status === "complete" ? (
            <CheckCircleIcon className="h-4 w-4" />
          ) : (
            <ArrowPathIcon className="h-4 w-4" />
          )}
          {action.label}
        </button>
      </div>

      <div className="mt-5 space-y-4">
        {day.exercises.length === 0 && (
          <div className="rounded-2xl border border-dashed border-emerald-500/40 bg-emerald-500/10 p-4 text-sm text-emerald-600 dark:text-emerald-200">
            <p className="font-semibold">No exercises yet.</p>
            <p>Add a block to keep your momentum going.</p>
          </div>
        )}
        {day.exercises.map((exercise) => (
          <ExerciseCard key={exercise.id} exercise={exercise} />
        ))}
      </div>
    </section>
  );
}

function RecoveryPreview({ plan }: { plan: DayPlan[] }) {
  const restDays = plan.filter((day) => day.status === "rest");
  if (restDays.length === 0) return null;
  return (
    <section className="rounded-3xl border border-white/40 bg-gradient-to-r from-violet-500/10 to-indigo-500/10 p-5 text-sm shadow-sm backdrop-blur dark:border-zinc-800/80 dark:from-violet-500/10 dark:to-indigo-500/10">
      <div className="flex items-center gap-3 text-violet-700 dark:text-violet-200">
        <TrophyIcon className="h-6 w-6" />
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-violet-500 dark:text-violet-300">
            Recovery Focus
          </p>
          <p className="text-base font-semibold">
            {restDays.length} scheduled reset{" "}
            {restDays.length === 1 ? "day" : "days"}
          </p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-violet-600 dark:text-violet-200/80">
        {restDays.map((day) => (
          <span
            key={day.id}
            className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/50 px-3 py-1 dark:bg-white/5"
          >
            {day.day} · {day.tip}
          </span>
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  const [weekPlan, setWeekPlan] = useState<DayPlan[]>(defaultWeekPlan);
  const [activeDayId, setActiveDayId] = useState<string>(defaultWeekPlan[0].id);
  const [sheetOpen, setSheetOpen] = useState(false);

  const stats = useWeeklyStats(weekPlan);
  const activeDay =
    weekPlan.find((day) => day.id === activeDayId) ?? weekPlan[0];

  const handleStatusChange = (status: DayStatus) => {
    setWeekPlan((current) =>
      current.map((day) =>
        day.id === activeDay.id ? { ...day, status } : day,
      ),
    );
  };

  const handleAddExercise = (exercise: Exercise) => {
    setWeekPlan((current) =>
      current.map((day) =>
        day.id === activeDay.id
          ? {
              ...day,
              status: day.status === "rest" ? "planned" : day.status,
              exercises: [...day.exercises, exercise],
            }
          : day,
      ),
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-100 via-white to-white px-4 pb-24 font-[var(--font-geist-sans)] text-zinc-900 dark:from-zinc-900 dark:via-zinc-950 dark:to-black dark:text-zinc-100">
      <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 py-8">
        <WeeklyHeader stats={stats} />
        <DaySelector
          plan={weekPlan}
          activeDayId={activeDay.id}
          onSelect={setActiveDayId}
        />
        <DayDetail day={activeDay} onToggleStatus={handleStatusChange} />
        <RecoveryPreview plan={weekPlan} />
        <section className="rounded-3xl border border-white/40 bg-white/70 p-5 shadow-sm backdrop-blur dark:border-zinc-800/80 dark:bg-zinc-900/70">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              Next 7 days focus
            </h2>
            <ArrowLongRightIcon className="h-5 w-5 text-zinc-400" />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-zinc-600 dark:text-zinc-300">
            <div className="rounded-2xl bg-zinc-900/5 p-3 dark:bg-white/5">
              <p className="text-xs uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
                Strength
              </p>
              <p className="mt-1 text-lg font-semibold text-zinc-900 dark:text-white">
                3 sessions
              </p>
            </div>
            <div className="rounded-2xl bg-zinc-900/5 p-3 dark:bg-white/5">
              <p className="text-xs uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
                Conditioning
              </p>
              <p className="mt-1 text-lg font-semibold text-zinc-900 dark:text-white">
                2 sessions
              </p>
            </div>
            <div className="rounded-2xl bg-zinc-900/5 p-3 dark:bg-white/5">
              <p className="text-xs uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
                Recovery
              </p>
              <p className="mt-1 text-lg font-semibold text-zinc-900 dark:text-white">
                {weekPlan.filter((day) => day.status === "rest").length} days
              </p>
            </div>
            <div className="rounded-2xl bg-zinc-900/5 p-3 dark:bg-white/5">
              <p className="text-xs uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
                Total exercises
              </p>
              <p className="mt-1 text-lg font-semibold text-zinc-900 dark:text-white">
                {stats.totalExercises}
              </p>
            </div>
          </div>
        </section>
      </main>

      <div className="fixed inset-x-0 bottom-6 z-30 flex justify-center">
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className="inline-flex items-center gap-3 rounded-full bg-emerald-500 px-6 py-4 text-sm font-semibold text-white shadow-xl shadow-emerald-500/40 transition hover:bg-emerald-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
        >
          <PlusIcon className="h-5 w-5" />
          Add block
        </button>
      </div>

      <AddExerciseSheet
        day={activeDay}
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        onSave={handleAddExercise}
      />
    </div>
  );
}
