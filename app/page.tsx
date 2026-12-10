import { Suspense } from "react";
import { getAllCourses } from "@/lib/data/courses";
import { DashboardWorkspace } from "@/components/dashboard-workspace";

async function CoursesLoader() {
  const courses = await getAllCourses();
  return <DashboardWorkspace courses={courses} />;
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
          교과목 데이터를 불러오는 중입니다...
        </div>
      }
    >
      <CoursesLoader />
    </Suspense>
  );
}
