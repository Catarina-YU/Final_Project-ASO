import { Suspense } from "react";
import { TaskBoard } from "@/components/tasks/task-board";

export default function DashboardPage() {
  return (
    <Suspense>
      <TaskBoard showSummary />
    </Suspense>
  );
}
