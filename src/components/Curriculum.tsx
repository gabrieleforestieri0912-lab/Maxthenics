"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen,
  Dumbbell,
  Target,
  Zap,
  Lock,
  ChevronDown,
  ListVideo,
  GraduationCap,
  Check,
} from "lucide-react";
import type { LessonKind, ProgramCurriculum } from "../data/curriculum";
import { useLanguage } from "../context/LanguageContext";

const KIND_ICON: Record<LessonKind, React.ElementType> = {
  intro: GraduationCap,
  theory: BookOpen,
  anatomy: BookOpen,
  technique: Target,
  plan: ListVideo,
  workout: Dumbbell,
  exercise: Dumbbell,
  tips: Zap,
};

interface CurriculumProps {
  curriculum: ProgramCurriculum;
  /** Lesson paragraphs by lesson id, only for who owns the program. */
  bodies?: Record<string, string[]>;
  /** Sales-page mode: descriptions hidden, non-free lessons locked. */
  preview?: boolean;
  /** Member-area navigation callbacks. */
  onOpenWorkout?: () => void;
  onOpenExercise?: (exerciseId?: string) => void;
  /** Completed lesson ids (member area). Enables progress + checkmarks. */
  progress?: Set<string>;
  onToggleLesson?: (lessonId: string) => void;
}

const Curriculum: React.FC<CurriculumProps> = ({
  curriculum,
  bodies,
  preview = false,
  onOpenWorkout,
  onOpenExercise,
  progress,
  onToggleLesson,
}) => {
  const { locale, t } = useLanguage();
  const [openSection, setOpenSection] = useState<string | null>(
    curriculum.sections[0]?.id ?? null
  );
  const [openLesson, setOpenLesson] = useState<string | null>(null);

  const doneCount = progress
    ? curriculum.sections.flatMap((s) => s.lessons).filter((l) => progress.has(l.id)).length
    : 0;

  // Running lesson numbers across sections (1-based, like "Lesson 12").
  const sectionOffsets = React.useMemo(() => {
    const offsets: number[] = [];
    let count = 0;
    for (const s of curriculum.sections) {
      offsets.push(count);
      count += s.lessons.length;
    }
    return offsets;
  }, [curriculum]);

  return (
    <div className="space-y-3">
      <p className="body-copy mb-5 text-sm">
        {t(`${curriculum.totalLessons} lezioni, in italiano e in inglese`, `${curriculum.totalLessons} lessons, in Italian and English`)}
        {progress && t(`. Completate: ${doneCount}`, `. Completed: ${doneCount}`)}
      </p>

      {curriculum.sections.map((section, si) => {
        const isOpen = openSection === section.id;
        const firstLessonNo = (sectionOffsets[si] ?? 0) + 1;
        const lastLessonNo = (sectionOffsets[si] ?? 0) + section.lessons.length;
        return (
          <div
            key={section.id}
            className="card overflow-hidden"
          >
            <button
              onClick={() => setOpenSection(isOpen ? null : section.id)}
              className="w-full p-4 sm:p-5 flex items-center gap-4 text-left hover:bg-zinc-900/[0.03] dark:hover:bg-white/[0.03] transition-colors duration-300 ease-out"
            >
              <span className="meta-mono shrink-0">{si + 1}</span>
              <span className="grow min-w-0">
                <span className="block font-semibold text-zinc-900 dark:text-white text-sm sm:text-base tracking-tight truncate">
                  {locale === "en" ? section.titleEn : section.title}
                </span>
                <span className="block text-[13px] text-zinc-500 font-medium mt-0.5">
                  {t(
                    `Lezioni ${firstLessonNo}–${lastLessonNo}`,
                    `Lessons ${firstLessonNo}–${lastLessonNo}`
                  )}{" "}
                  · {section.lessons.length}{" "}
                  {t("lezioni", "lessons")}
                </span>
              </span>
              <ChevronDown
                size={18}
                className={`text-zinc-500 transition-transform shrink-0 ${isOpen ? "rotate-180" : ""}`}
              />
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden"
                >
                  <div className="px-3 sm:px-4 pb-4 space-y-1.5">
                    {section.lessons.map((lesson, li) => {
                      const lessonNo = firstLessonNo + li;
                      const Icon = KIND_ICON[lesson.kind];
                      const locked = preview && !lesson.freePreview;
                      const expanded = !locked && openLesson === lesson.id;
                      const done = progress?.has(lesson.id) ?? false;
                      return (
                        <div
                          key={lesson.id}
                          className={`rounded-xl border transition-colors duration-300 ease-out ${
                            locked
                              ? "border-zinc-200 dark:border-white/5 bg-zinc-100 dark:bg-zinc-950/40"
                              : done
                                ? "border-zinc-200 dark:border-white/5"
                                : "border-zinc-200 dark:border-white/5 bg-white dark:bg-zinc-950/60 hover:border-zinc-400 dark:hover:border-white/15"
                          }`}
                        >
                          <button
                            disabled={locked}
                            onClick={() => setOpenLesson(expanded ? null : lesson.id)}
                            className={`w-full p-3 flex items-center gap-3 text-left ${
                              locked ? "cursor-not-allowed" : ""
                            }`}
                          >
                            <span
                              className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                locked
                                  ? "text-zinc-400 dark:text-zinc-600"
                                  : done
                                    ? "text-green-600 dark:text-green-400"
                                    : "text-zinc-500"
                              }`}
                            >
                              {locked ? (
                                <Lock size={14} />
                              ) : done ? (
                                <Check size={14} strokeWidth={3} />
                              ) : (
                                <Icon size={14} />
                              )}
                            </span>
                            <span className="grow min-w-0">
                              <span
                                className={`block text-[13px] ${
                                  locked
                                    ? "text-zinc-400 dark:text-zinc-600"
                                    : "text-zinc-500"
                                }`}
                              >
                                {t("Lezione", "Lesson")} {lessonNo}
                              </span>
                              <span
                                className={`block text-sm font-medium truncate ${
                                  locked ? "text-zinc-400 dark:text-zinc-600" : done ? "text-zinc-500 dark:text-zinc-400" : "text-zinc-800 dark:text-zinc-100"
                                }`}
                              >
                                {locale === "en"
                                  ? lesson.titleEn
                                  : lesson.title}
                              </span>
                            </span>
                            {preview && lesson.freePreview && (
                              <span className="shrink-0 text-[13px] font-medium text-red-600 dark:text-red-400">
                                {t("Anteprima", "Preview")}
                              </span>
                            )}
                            {!preview && onToggleLesson && !locked && (
                              <span
                                role="button"
                                tabIndex={0}
                                aria-label={t("Segna come completata", "Mark as done")}
                                aria-pressed={done}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onToggleLesson(lesson.id);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter" || e.key === " ") {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    onToggleLesson(lesson.id);
                                  }
                                }}
                                className={`shrink-0 w-7 h-7 rounded-lg border flex items-center justify-center transition-smooth ${
                                  done
                                    ? "bg-green-500 border-green-500 text-white"
                                    : "border-zinc-300 dark:border-white/15 text-zinc-400 dark:text-zinc-600 hover:border-green-500/50 hover:text-green-400"
                                }`}
                              >
                                <Check size={14} strokeWidth={3} />
                              </span>
                            )}
                            {!locked && (
                              <ChevronDown
                                size={15}
                                className={`text-zinc-500 transition-transform shrink-0 ${
                                  expanded ? "rotate-180" : ""
                                }`}
                              />
                            )}
                          </button>

                          <AnimatePresence initial={false}>
                            {expanded && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                className="overflow-hidden"
                              >
                                <div className="px-3 pb-3 pt-1 ml-11">
                                  <div className="space-y-3 mb-3">
                                    {(bodies?.[lesson.id] ?? [locale === "en" ? lesson.descriptionEn : lesson.description]).map((paragraph) => (
                                      <p key={paragraph} className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                                        {paragraph}
                                      </p>
                                    ))}
                                  </div>
                                  <div className="flex flex-wrap gap-2">
                                    {(lesson.kind === "workout" ||
                                      lesson.kind === "plan") &&
                                      onOpenWorkout && (
                                        <button
                                          onClick={onOpenWorkout}
                                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-[13px] font-semibold transition-colors duration-300 ease-out"
                                        >
                                          <Dumbbell size={12} />
                                          {t(
                                            "Vai al workout",
                                            "Go to workout"
                                          )}
                                        </button>
                                      )}
                                    {lesson.kind === "exercise" &&
                                      onOpenExercise && (
                                        <button
                                          onClick={() =>
                                            onOpenExercise(lesson.exerciseId)
                                          }
                                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-700 dark:bg-white/10 dark:hover:bg-white/15 text-white text-[13px] font-semibold transition-colors duration-300 ease-out"
                                        >
                                          <Dumbbell size={12} />
                                          {t(
                                            "Apri negli esercizi",
                                            "Open in exercises"
                                          )}
                                        </button>
                                      )}
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
};

export default Curriculum;
