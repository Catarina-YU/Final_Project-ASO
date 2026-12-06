import { Suspense } from "react";
import { TaskBoard } from "@/components/tasks/task-board";

export default function TasksPage() {
  return (
    <Suspense>
      <TaskBoard />
    </Suspense>
  );
}
