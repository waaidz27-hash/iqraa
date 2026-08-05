import { useEffect } from 'react';
import type { Subject } from '../types';
import {
  ArrowLeft,
  Clock,
  CheckCircle2,
  BookOpen,
  Home,
  ChevronLeft,
  Play,
  Layers,
} from 'lucide-react';

interface SubjectViewProps {
  subject: Subject;
  onNavigate: (subjectId: string, lessonId: string) => void;
  onHome: () => void;
  completedLessons: Set<string>;
  toggleComplete: (lessonKey: string) => void;
  userName: string;
  onGenerateCertificate: (subjectId: string) => void;
}

export function SubjectView({
  subject,
  onNavigate,
  onHome,
  completedLessons,
  toggleComplete,
  userName,
  onGenerateCertificate,
}: SubjectViewProps) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [subject.id]);

  const completedCount = subject.lessons.filter((l) =>
    completedLessons.has(`${subject.id}:${l.id}`)
  ).length;
  const progressPercent = Math.round((completedCount / subject.lessons.length) * 100);
  const firstUncompleted = subject.lessons.find(
    (l) => !completedLessons.has(`${subject.id}:${l.id}`)
  );

  return (
    <div className="min-h-screen bg-ink-900">
      {/* Top bar */}
      <div className="sticky top-0 z-30 border-b border-slate-800 bg-ink-900/90 backdrop-blur-lg">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3">
          <button
            onClick={onHome}
            className="flex items-center gap-1.5 text-sm text-slate-400 transition hover:text-white"
          >
            <Home className="h-4 w-4" />
            <span className="hidden sm:inline">الرئيسية</span>
          </button>
        </div>
      </div>

      {/* Hero */}
      <div className="relative overflow-hidden">
        <img
          src={subject.heroImage}
          alt={subject.title}
          className="absolute inset-0 h-full w-full object-cover opacity-25"
          loading="lazy"
        />
        <div className={`absolute inset-0 bg-gradient-to-br ${subject.gradient} opacity-15`} />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-900 via-ink-900/85 to-ink-900/50" />
        <div className="relative mx-auto max-w-5xl px-4 py-16 sm:py-24">
          <div className={`mb-5 inline-flex items-center gap-2 rounded-full bg-gradient-to-r ${subject.gradient} px-4 py-1.5 text-xs font-bold text-white shadow-lg`}>
            <Layers className="h-3.5 w-3.5" />
            {subject.lessons.length} دروس
          </div>

          {completedCount === subject.lessons.length && (
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-4 py-2 text-sm font-semibold text-emerald-200 ring-1 ring-emerald-500/30">
              <CheckCircle2 className="h-4 w-4 text-emerald-300" />
              المادة مكتملة ويمكن تحميل الشهادة
            </div>
          )}

          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="text-slate-400">تقدمك في هذه المادة</span>
            <span className="font-bold text-white">{progressPercent}%</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-slate-800">
            <div
              className={`progress-bar-fill h-full rounded-full bg-gradient-to-r ${subject.gradient}`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="mt-2 text-sm text-slate-500">
            {completedCount} من {subject.lessons.length} دروس مكتملة
          </div>

          {completedCount === subject.lessons.length && (
            <div className="mt-6 rounded-3xl border border-teal-500/20 bg-teal-500/5 p-5 text-right">
              <h3 className="mb-2 text-lg font-bold text-white">تهانينا!</h3>
              <p className="mb-4 text-sm leading-relaxed text-slate-300">
                لقد أكملت جميع دروس هذه المادة. يمكنك تحميل شهادة إتمام المادة الآن.
              </p>
              <button
                onClick={() => onGenerateCertificate(subject.id)}
                className="rounded-2xl bg-teal-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-teal-400"
              >
                تحميل شهادة {subject.title}
              </button>
            </div>
          )}

          {firstUncompleted && (
            <button
              onClick={() => onNavigate(subject.id, firstUncompleted.id)}
              className={`mt-8 flex items-center gap-2 rounded-xl bg-gradient-to-r ${subject.gradient} px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:scale-105`}
            >
              <Play className="h-4 w-4 fill-white" />
              {completedCount > 0 ? 'أكمل التعلم' : 'ابدأ الدرس الأول'}
            </button>
          )}
        </div>
      </div>

      {/* Lessons list */}
      <div className="mx-auto max-w-5xl px-4 py-12">
        <h2 className="mb-6 flex items-center gap-2 text-2xl font-bold text-white">
          <BookOpen className="h-6 w-6 text-teal-400" />
          جميع الدروس
        </h2>
        <div className="grid gap-3">
          {subject.lessons.map((lesson, i) => {
            const lessonKey = `${subject.id}:${lesson.id}`;
            const isCompleted = completedLessons.has(lessonKey);
            const isCurrent = firstUncompleted?.id === lesson.id;

            return (
              <div
                key={lesson.id}
                onClick={() => onNavigate(subject.id, lesson.id)}
                className={`group flex items-center gap-4 rounded-2xl border p-5 text-right transition-all hover:scale-[1.01] sm:p-6 ${
                  isCurrent
                    ? 'border-teal-500/40 bg-teal-500/5 hover:bg-teal-500/10'
                    : 'border-slate-700/50 bg-ink-800/50 hover:border-slate-600 hover:bg-ink-700/50'
                } cursor-pointer`}
              >
                {/* Number / completion */}
                <div className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-lg font-bold transition ${
                  isCompleted
                    ? 'bg-teal-500/20 text-teal-400'
                    : isCurrent
                    ? `bg-gradient-to-br ${subject.gradient} text-white`
                    : 'bg-slate-800 text-slate-400 group-hover:bg-slate-700'
                }`}>
                  {isCompleted ? (
                    <CheckCircle2 className="h-7 w-7" />
                  ) : (
                    <span>{i + 1}</span>
                  )}
                </div>

                {/* Content */}
                <div className="min-w-0 flex-1">
                  <h3 className={`mb-1 text-lg font-bold transition ${
                    isCompleted ? 'text-slate-400' : 'text-white group-hover:text-teal-300'
                  }`}>
                    {lesson.title}
                  </h3>
                  <p className="mb-2 line-clamp-1 text-sm text-slate-500">{lesson.subtitle}</p>
                  <div className="flex items-center gap-4 text-xs text-slate-600">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {lesson.duration}
                    </span>
                    <span className="flex items-center gap-1">
                      <Layers className="h-3.5 w-3.5" />
                      {lesson.sections.length} أقسام
                    </span>
                    {isCompleted && (
                      <span className="flex items-center gap-1 font-semibold text-teal-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        مكتملة
                      </span>
                    )}
                    {isCurrent && !isCompleted && (
                      <span className="flex items-center gap-1 font-semibold text-teal-400">
                        <Play className="h-3 w-3 fill-teal-400" />
                        ابدأ هنا
                      </span>
                    )}
                  </div>
                </div>

                {/* Complete button */}
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    toggleComplete(lessonKey);
                  }}
                  className={`rounded-full px-3 py-2 text-xs font-semibold transition ${
                    isCompleted
                      ? 'bg-teal-500/20 text-teal-300 hover:bg-teal-500/30'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {isCompleted ? 'غير مكتمل' : 'إكمال'}
                </button>

                {/* Arrow */}
                <ChevronLeft className="h-5 w-5 shrink-0 text-slate-600 transition group-hover:text-teal-400" />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
