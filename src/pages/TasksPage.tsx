import React, { useMemo, useState } from 'react';
import { Calendar, CheckSquare, Edit2, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ExtraTask } from '../types';
import { KANHA_IMAGES, TASK_FILTER_KANHA_MAP } from '../data/kanhaAssets';
import { formatShortDate, getTodayKey } from '../utils/dateUtils';
import { TaskItemRow } from '../components/TaskItemRow';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { PixelGamepad, PixelGem } from '../components/PixelDecorations';

interface TasksPageProps {
  onOpenNewExtraTask: () => void;
  onEditExtraTask: (task: ExtraTask) => void;
  onOpenMissedModal: (target: {
    kind: 'habit' | 'extra';
    id: string;
    dateKey: string;
    title: string;
    initialTag?: string;
    initialText?: string;
  }) => void;
}

export function TasksPage({
  onOpenNewExtraTask,
  onEditExtraTask,
  onOpenMissedModal,
}: TasksPageProps) {
  const { data, setExtraTaskStatus, deleteExtraTask } = useApp();
  const kanhaMode = Boolean(data.profile.kanhaMode);
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'overdue' | 'completed' | 'missed'>('all');
  const [confirmTask, setConfirmTask] = useState<ExtraTask | null>(null);
  const today = getTodayKey();

  const filteredTasks = useMemo(() => {
    const sorted = [...data.extraTasks].sort((a, b) => a.date.localeCompare(b.date));
    return sorted.filter((t) => {
      if (filter === 'upcoming') return t.date >= today && t.status === 'pending';
      if (filter === 'overdue') return t.date < today && t.status === 'pending';
      if (filter === 'completed') return t.status === 'completed';
      if (filter === 'missed') return t.status === 'missed';
      return true;
    });
  }, [data.extraTasks, filter, today]);

  return (
    <div className="space-y-6">
      <div
        className={`rounded-3xl border border-[#D4E4F2] p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 ${
          kanhaMode ? 'bg-gradient-to-r from-[#D9EAF7]/75 to-[#F8EDC9]/60' : 'bg-[#EBF3FB]'
        }`}
      >
        <div className="flex items-center gap-4">
          {kanhaMode ? (
            <img
              src={TASK_FILTER_KANHA_MAP[filter] || KANHA_IMAGES.oneDay}
              alt="Tasks Mascot"
              className="w-24 h-24 object-contain rounded-2xl shrink-0"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-white/85 flex items-center justify-center shrink-0">
              <CheckSquare className="w-8 h-8 text-[#5A8FBC]" />
            </div>
          )}
          <div>
            <h1 className="font-pixel text-lg sm:text-xl text-[#514D60]">Extra &amp; One-Time Tasks</h1>
            <p className="text-xs sm:text-sm text-[#6B667C] mt-0.5">
              Assignments, milestones, meetings, and special date-specific quests.
            </p>
          </div>
        </div>
        <button
          onClick={onOpenNewExtraTask}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#88BBE6] hover:bg-[#73ACE0] text-white text-xs font-bold shadow-xs"
        >
          <Plus className="w-4 h-4" /> Add Extra Task
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'all', label: 'All Tasks' },
            { id: 'upcoming', label: 'Upcoming' },
            { id: 'overdue', label: 'Overdue' },
            { id: 'completed', label: 'Completed' },
            { id: 'missed', label: 'Missed' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${
              filter === tab.id
                ? 'bg-[#D9EAF7] border-[#99C3E7] text-[#514D60]'
                : 'bg-white border-[#ECE8F6] text-[#7E7991] hover:bg-[#F3F8FD]'
            }`}
          >
            {kanhaMode && (
              <img
                src={TASK_FILTER_KANHA_MAP[tab.id] || KANHA_IMAGES.oneDay}
                alt=""
                className="w-5 h-5 object-contain rounded-md"
              />
            )}
            {tab.label}
          </button>
        ))}
      </div>

      {filteredTasks.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#DCE8F3] p-10 text-center">
          {kanhaMode ? (
            <img
              src={KANHA_IMAGES.daisy}
              alt="Kanha daisy"
              className="w-20 h-20 object-contain mx-auto mb-3"
            />
          ) : (
            <CheckSquare className="w-12 h-12 text-[#88BBE6] mx-auto mb-3" />
          )}
          <h3 className="font-pixel text-sm text-[#514D60]">No tasks in this view</h3>
          <p className="text-xs text-[#7E7991] mt-1">
            Add a one-time task for any date to keep track of deadlines and special goals.
          </p>
          <button
            onClick={onOpenNewExtraTask}
            className="mt-4 px-4 py-2.5 rounded-2xl bg-[#88BBE6] text-white text-xs font-bold hover:bg-[#73ACE0]"
          >
            Add Extra Task
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTasks.map((t) => {
            const isOverdue = t.date < today && t.status === 'pending';
            return (
              <div key={t.id} className="flex items-start gap-2">
                <div className="flex-1 min-w-0">
                  <TaskItemRow
                    title={t.title}
                    subtitle={t.description}
                    category={t.category}
                    priority={t.priority}
                    status={t.status}
                    timeLabel={t.deadline}
                    badgeText={
                      isOverdue
                        ? `Overdue · ${formatShortDate(t.date)}`
                        : formatShortDate(t.date)
                    }
                    missedReasonTag={t.missedReasonTag}
                    missedReasonText={t.missedReasonText}
                    tintColor="#D9EAF7"
                    onComplete={() => setExtraTaskStatus(t.id, 'completed')}
                    onMarkMissed={() =>
                      onOpenMissedModal({
                        kind: 'extra',
                        id: t.id,
                        dateKey: t.date,
                        title: t.title,
                        initialTag: t.missedReasonTag,
                        initialText: t.missedReasonText,
                      })
                    }
                    onSkip={() => setExtraTaskStatus(t.id, 'skipped')}
                    onResetPending={() => setExtraTaskStatus(t.id, 'pending')}
                    onEditReason={() =>
                      onOpenMissedModal({
                        kind: 'extra',
                        id: t.id,
                        dateKey: t.date,
                        title: t.title,
                        initialTag: t.missedReasonTag,
                        initialText: t.missedReasonText,
                      })
                    }
                  />
                </div>
                <div className="flex flex-col gap-1 pt-2">
                  <button
                    onClick={() => onEditExtraTask(t)}
                    className="p-2 rounded-xl bg-white border border-[#ECE8F6] hover:bg-[#D9EAF7]/50 text-[#6B667C]"
                    title="Edit task"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setConfirmTask(t)}
                    className="p-2 rounded-xl bg-white border border-[#ECE8F6] hover:bg-[#F6DCE8]/60 text-[#B85A7C]"
                    title="Delete task"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmTask)}
        title="Delete Extra Task?"
        message={`Are you sure you want to permanently delete "${confirmTask?.title}"?`}
        confirmLabel="Delete"
        onConfirm={() => {
          if (confirmTask) deleteExtraTask(confirmTask.id);
          setConfirmTask(null);
        }}
        onCancel={() => setConfirmTask(null)}
      />
    </div>
  );
}
