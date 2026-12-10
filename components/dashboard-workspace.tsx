"use client";

import { useState } from "react";
import type { CourseRecord, SelectedMenu } from "@/lib/types/course";
import { SidebarMenu } from "@/components/sidebar-menu";
import { CourseDashboard } from "@/components/course-dashboard";
import { CourseChatbot } from "@/components/course-chatbot";

interface DashboardWorkspaceProps {
  courses: readonly CourseRecord[];
}

export function DashboardWorkspace({ courses }: DashboardWorkspaceProps) {
  const [selectedMenu, setSelectedMenu] = useState<SelectedMenu>({
    type: "all",
  });

  return (
    <div className="flex min-h-screen bg-[#FAF9F6]">
      <SidebarMenu
        selectedMenu={selectedMenu}
        onSelectMenu={setSelectedMenu}
      />
      <main
        aria-label="교과목 대시보드"
        className="flex min-w-0 flex-1 flex-col pt-14 lg:pt-0"
      >
        <div className="flex-1">
          <CourseDashboard
            courses={courses}
            selectedMenu={selectedMenu}
            onSelectMenu={setSelectedMenu}
          />
        </div>
        <footer className="mt-8 border-t border-slate-200 bg-white px-4 py-4 text-xs text-slate-500 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
            <p className="font-medium text-slate-600">정수연</p>
            <div className="flex flex-wrap items-center gap-4">
              <a
                href="https://www.inu.ac.kr"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#014697] transition-colors hover:underline"
              >
                인천대학교 홈페이지
              </a>
              <a
                href="https://portal.inu.ac.kr"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#014697] transition-colors hover:underline"
              >
                INU 포털
              </a>
            </div>
          </div>
        </footer>
      </main>
      <CourseChatbot />
    </div>
  );
}
