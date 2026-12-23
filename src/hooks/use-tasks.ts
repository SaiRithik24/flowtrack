
"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export type TaskStatus = "todo" | "progress" | "done";

export type Task = {
  id: string;
  title: string;
  category: string;
  date: string;
  time: string;
  priority: "Low" | "Medium" | "High";
  status: TaskStatus;
  completed_at: string | null;
};

export type CreateTaskInput = {
  title: string;
  category: string;
  date: string;
  time: string;
  priority: "Low" | "Medium" | "High";
  status?: TaskStatus;
};

export type UpdateTaskInput = Partial<CreateTaskInput>;

const TASKS_CHANGED_EVENT = "flowtrack-tasks-changed";

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshTasks = useCallback(async () => {
    try {
      const supabase = createClient();

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        throw new Error("Please log in to view your tasks.");
      }

      const { data, error: fetchError } = await supabase
        .from("tasks")
        .select(
          "id, title, category, date, time, priority, status, completed_at"
        )
        .order("created_at", { ascending: false });

      if (fetchError) throw fetchError;

      const formattedTasks: Task[] = (data ?? []).map((task) => ({
        id: task.id,
        title: task.title,
        category: task.category,
        date: task.date ?? "",
        time: task.time ?? "",
        priority: task.priority as Task["priority"],
        status: task.status as TaskStatus,
        completed_at: task.completed_at,
      }));

      setTasks(formattedTasks);
      setError(null);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not load tasks.";

      setError(message);
      console.error("FlowTrack task loading error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshTasks();

    const handleTasksChanged = () => {
      void refreshTasks();
    };

    window.addEventListener(TASKS_CHANGED_EVENT, handleTasksChanged);

    return () => {
      window.removeEventListener(TASKS_CHANGED_EVENT, handleTasksChanged);
    };
  }, [refreshTasks]);

  const createTask = useCallback(
    async (task: CreateTaskInput) => {
      const supabase = createClient();
      const status = task.status ?? "todo";

      const { error: insertError } = await supabase.from("tasks").insert({
        title: task.title.trim(),
        category: task.category,
        date: task.date || null,
        time: task.time || null,
        priority: task.priority,
        status,
        completed_at: status === "done" ? new Date().toISOString() : null,
      });

      if (insertError) throw insertError;

      await refreshTasks();
      window.dispatchEvent(new Event(TASKS_CHANGED_EVENT));
    },
    [refreshTasks]
  );

  const updateTask = useCallback(
    async (id: string, updates: UpdateTaskInput) => {
      const supabase = createClient();

      const { data: existingTask, error: fetchError } = await supabase
        .from("tasks")
        .select("status, completed_at")
        .eq("id", id)
        .single();

      if (fetchError) throw fetchError;

      let completedAt = existingTask.completed_at;

      if (updates.status === "done" && existingTask.status !== "done") {
        completedAt = new Date().toISOString();
      } else if (
        updates.status !== undefined &&
        updates.status !== "done"
      ) {
        completedAt = null;
      } else if (
        updates.status === "done" &&
        !existingTask.completed_at
      ) {
        completedAt = new Date().toISOString();
      }

      const updateData = {
        ...updates,
        ...(updates.title !== undefined
          ? { title: updates.title.trim() }
          : {}),
        ...(updates.date !== undefined
          ? { date: updates.date || null }
          : {}),
        ...(updates.time !== undefined
          ? { time: updates.time || null }
          : {}),
        completed_at: completedAt,
        updated_at: new Date().toISOString(),
      };

      const { error: updateError } = await supabase
        .from("tasks")
        .update(updateData)
        .eq("id", id);

      if (updateError) throw updateError;

      await refreshTasks();
      window.dispatchEvent(new Event(TASKS_CHANGED_EVENT));
    },
    [refreshTasks]
  );

  const deleteTask = useCallback(
    async (id: string) => {
      const supabase = createClient();

      const { error: deleteError } = await supabase
        .from("tasks")
        .delete()
        .eq("id", id);

      if (deleteError) throw deleteError;

      await refreshTasks();
      window.dispatchEvent(new Event(TASKS_CHANGED_EVENT));
    },
    [refreshTasks]
  );

  return {
    tasks,
    loading,
    error,
    refreshTasks,
    createTask,
    updateTask,
    deleteTask,
  };
}
