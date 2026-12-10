"use client";

import { useMemo, useState } from "react";
import {
  computeDashboardStats,
  filterCourses,
} from "@/lib/analytics/course-stats";
import type { CourseRecord, SelectedMenu } from "@/lib/types/course";
import { InteractiveBarChart } from "@/components/charts/interactive-bar-chart";
import { InteractiveDonutChart } from "@/components/charts/interactive-donut-chart";
import { InteractiveTimeChart } from "@/components/charts/interactive-time-chart";
import { MarkdownViewer } from "@/components/markdown-viewer";
import { DEPARTMENT_URLS } from "@/lib/data/department-urls";

interface CourseDashboardProps {
  courses: readonly CourseRecord[];
  selectedMenu: SelectedMenu;
  onSelectMenu: (menu: SelectedMenu) => void;
}

const PAGE_SIZE = 15;

export function CourseDashboard({
  courses,
  selectedMenu,
  onSelectMenu,
}: CourseDashboardProps) {
  const [tableQuery, setTableQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisMarkdown, setAnalysisMarkdown] = useState("");
  const [analysisScopeLabel, setAnalysisScopeLabel] = useState("");
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  const filteredCourses = useMemo(
    () => filterCourses(courses, selectedMenu),
    [courses, selectedMenu]
  );

  const stats = useMemo(
    () => computeDashboardStats(filteredCourses, selectedMenu),
    [filteredCourses, selectedMenu]
  );

  const searchedCourses = useMemo(() => {
    const q = tableQuery.trim().toLowerCase();
    if (!q) return filteredCourses;
    return filteredCourses.filter(
      (c) =>
        c.교과목명.toLowerCase().includes(q) ||
        c.학수번호.toLowerCase().includes(q) ||
        c.담당교수.toLowerCase().includes(q) ||
        c["학과(부)"].toLowerCase().includes(q)
    );
  }, [filteredCourses, tableQuery]);

  const totalPages = Math.max(1, Math.ceil(searchedCourses.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pagedCourses = searchedCourses.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const handleSelectWithReset = (menu: SelectedMenu) => {
    setCurrentPage(1);
    setTableQuery("");
    onSelectMenu(menu);
  };

  const handleAnalyzeCourses = async () => {
    setAiModalOpen(true);
    setIsAnalyzing(true);
    setAnalysisError(null);
    setAnalysisMarkdown("");

    try {
      const response = await fetch("/api/analyze-courses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ selectedMenu }),
      });

      const data = (await response.json()) as {
        markdown?: string;
        scopeLabel?: string;
        error?: string;
      };

      if (!response.ok || !data.markdown) {
        throw new Error(data.error || "AI 강의 분석 요청에 실패했습니다.");
      }

      setAnalysisMarkdown(data.markdown);
      setAnalysisScopeLabel(data.scopeLabel ?? "교과목");
    } catch (error) {
      setAnalysisError(
        error instanceof Error
          ? error.message
          : "AI 강의 분석 중 오류가 발생했습니다."
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDownloadMarkdown = () => {
    if (!analysisMarkdown) return;
    const safeScope = (analysisScopeLabel || "전체")
      .replace(/[\\/:*?"<>|]/g, "_")
      .replace(/\s+/g, "_");
    const blob = new Blob([analysisMarkdown], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `인천대_26-2_강의분석_${safeScope}.md`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const departmentUrl =
    selectedMenu.type === "department" && selectedMenu.college !== "교양"
      ? DEPARTMENT_URLS[selectedMenu.department]
      : undefined;

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      {/* 상단 브레드크럼 (Breadcrumb) */}
      <header className="flex flex-col gap-2 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <nav aria-label="브레드크럼" className="flex flex-wrap items-center gap-1.5 text-sm">
            <button
              type="button"
              onClick={() => handleSelectWithReset({ type: "all" })}
              className={`rounded-md px-2 py-1 font-medium transition-colors ${
                selectedMenu.type === "all"
                  ? "bg-[#014697] text-white"
                  : "text-slate-500 hover:bg-slate-200/70 hover:text-slate-900"
              }`}
            >
              전체
            </button>

            {selectedMenu.type !== "all" && (
              <>
                <span className="text-slate-400" aria-hidden="true">
                  /
                </span>
                <button
                  type="button"
                  onClick={() =>
                    handleSelectWithReset({
                      type: "college",
                      college: selectedMenu.college,
                    })
                  }
                  className={`rounded-md px-2 py-1 font-medium transition-colors ${
                    selectedMenu.type === "college"
                      ? "bg-[#014697] text-white"
                      : "text-slate-500 hover:bg-slate-200/70 hover:text-slate-900"
                  }`}
                >
                  {selectedMenu.college}
                </button>
              </>
            )}

            {selectedMenu.type === "department" && (
              <>
                <span className="text-slate-400" aria-hidden="true">
                  /
                </span>
                <span className="rounded-md bg-[#014697] px-2.5 py-1 font-semibold text-white">
                  {selectedMenu.department}
                </span>
              </>
            )}
          </nav>

          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              {selectedMenu.type === "all"
                ? "인천대학교 교과목 대시보드"
                : selectedMenu.type === "college"
                  ? `${selectedMenu.college} 교과목 현황`
                  : `${selectedMenu.department} 교과목 대시보드`}
            </h1>
            {departmentUrl && (
              <a
                href={departmentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-md border border-[#014697]/30 bg-[#014697]/5 px-2.5 py-1 text-xs font-semibold text-[#014697] transition-colors hover:bg-[#014697] hover:text-white"
              >
                <span>학과 홈페이지</span>
                <svg
                  className="h-3.5 w-3.5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M4.25 5.5a.75.75 0 00-.75.75v8.5c0 .414.336.75.75.75h8.5a.75.75 0 00.75-.75v-4a.75.75 0 011.5 0v4A2.25 2.25 0 0112.75 17h-8.5A2.25 2.25 0 012 14.75v-8.5A2.25 2.25 0 014.25 4h5a.75.75 0 010 1.5h-5z"
                    clipRule="evenodd"
                  />
                  <path
                    fillRule="evenodd"
                    d="M6.194 12.753a.75.75 0 001.06.053L16.5 4.44v2.81a.75.75 0 001.5 0v-4.5a.75.75 0 00-.75-.75h-4.5a.75.75 0 000 1.5h2.553l-9.056 8.194a.75.75 0 00-.053 1.06z"
                    clipRule="evenodd"
                  />
                </svg>
              </a>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <span className="text-xs font-medium text-slate-500">
            기준 학기: 2026년 2학기
          </span>
          <button
            type="button"
            onClick={handleAnalyzeCourses}
            disabled={isAnalyzing}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#014697] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#01387a] focus:outline-none focus:ring-2 focus:ring-[#014697]/30 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <svg
              className="h-4 w-4 text-amber-300"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z" />
            </svg>
            AI 강의 분석
          </button>
        </div>
      </header>

      {/* KPI 카드 4종 */}
      <section
        aria-label="핵심 지표 요약"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            총 강좌수
          </p>
          <p className="mt-2 text-3xl font-bold text-slate-900 tabular-nums">
            {stats.totalCourses.toLocaleString("ko-KR")}
            <span className="ml-1 text-base font-medium text-slate-500">
              강좌
            </span>
          </p>
          <p className="mt-1.5 text-xs text-slate-500">
            시간표 미지정 {stats.unscheduledCount.toLocaleString("ko-KR")}강좌
            포함
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            총 수강인원
          </p>
          <p className="mt-2 text-3xl font-bold text-[#014697] tabular-nums">
            {stats.totalEnrollment.toLocaleString("ko-KR")}
            <span className="ml-1 text-base font-medium text-slate-500">
              명
            </span>
          </p>
          <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
            총 정원 {stats.totalCapacity.toLocaleString("ko-KR")}명
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            평균 수강률
          </p>
          <p className="mt-2 text-3xl font-bold text-emerald-600 tabular-nums">
            {stats.avgFillRate}
            <span className="ml-0.5 text-lg font-semibold">%</span>
          </p>
          <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
            전체 정원 대비 {stats.overallFillRate}%
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            원어 강의 비율
          </p>
          <p className="mt-2 text-3xl font-bold text-amber-600 tabular-nums">
            {stats.foreignLanguageRate}
            <span className="ml-0.5 text-lg font-semibold">%</span>
          </p>
          <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
            {stats.foreignLanguageCount.toLocaleString("ko-KR")} /{" "}
            {stats.totalCourses.toLocaleString("ko-KR")}강좌
          </p>
        </div>
      </section>

      {/* 이수구분별 강좌수 / 이수구분별 평균 수강인원 */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              이수구분별 강좌수
            </h2>
            <span className="text-xs text-slate-400">마우스를 올려 수치 확인</span>
          </div>
          <InteractiveBarChart
            orientation="vertical"
            barColor="#8EAEE8"
            accentColor="#E8B87D"
            data={stats.byCategoryCount.map((item) => ({
              label: item.label,
              value: item.value,
              formattedValue: `${item.value.toLocaleString("ko-KR")}강좌`,
              subText: `비율 ${item.ratio}%`,
            }))}
          />
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              이수구분별 평균 수강인원
            </h2>
            <span className="text-xs text-slate-400">마우스를 올려 수치 확인</span>
          </div>
          <InteractiveBarChart
            orientation="vertical"
            barColor="#9ED1E8"
            accentColor="#E8B87D"
            data={stats.byCategoryAvgEnrollment.map((item) => ({
              label: item.label,
              value: item.avgEnrollment,
              formattedValue: `평균 ${item.avgEnrollment.toLocaleString("ko-KR")}명`,
              subText: `총 ${item.totalEnrollment.toLocaleString("ko-KR")}명 · ${item.courseCount.toLocaleString("ko-KR")}강좌`,
            }))}
          />
        </div>
      </section>

      {/* 수업방법 유형 분포 / 학점 구성 비율 */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              수업방법 유형 분포
            </h2>
            <span className="text-xs text-slate-400">수업유형 기준</span>
          </div>
          <InteractiveDonutChart
            data={stats.byTeachingMethod}
            centerTitle="전체 강좌"
            unit="강좌"
          />
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              학점 구성 비율
            </h2>
            <span className="text-xs text-slate-400">학점별 강좌수</span>
          </div>
          <InteractiveDonutChart
            data={stats.byCreditRatio}
            centerTitle="총 강좌"
            unit="강좌"
          />
        </div>
      </section>

      {/* 담당 교수별 강좌수(Top 8) / 요일별 수업 강좌 수 / 수업 시간별 강좌 수 */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              담당 교수별 강좌수 (Top 8)
            </h2>
            <span className="text-xs text-slate-400">상위 8명</span>
          </div>
          <InteractiveBarChart
            orientation="horizontal"
            barColor="#C4A9F0"
            accentColor="#E8B87D"
            data={stats.topProfessors.map((prof) => ({
              label: prof.label,
              value: prof.value,
              formattedValue: `${prof.value.toLocaleString("ko-KR")}강좌`,
              subText: `총 수강 ${prof.totalEnrollment.toLocaleString("ko-KR")}명 (${prof.ratio}%)`,
            }))}
          />
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              요일별 수업 강좌 수
            </h2>
            <span className="text-xs text-slate-400">월 ~ 토</span>
          </div>
          <InteractiveBarChart
            orientation="vertical"
            barColor="#95D6B5"
            accentColor="#E8B87D"
            height={280}
            data={stats.byDayOfWeek.map((day) => ({
              label: day.label,
              value: day.value,
              formattedValue: `${day.value.toLocaleString("ko-KR")}강좌`,
              subText: `전체 강좌 중 ${day.ratio}%`,
            }))}
          />
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              수업 시간별 강좌 수
            </h2>
            <span className="text-xs text-slate-400">시작 시간대 기준</span>
          </div>
          <InteractiveTimeChart data={stats.byTimeSlot} height={280} />
        </div>
      </section>

      {/* 대학별 강좌 분석 요약 */}
      <section className="rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="flex flex-col gap-1 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-bold text-slate-900">
            {stats.summaryTitle}
          </h2>
          {selectedMenu.type !== "department" && (
            <span className="text-xs text-slate-400">
              항목을 클릭하면 해당 단위로 이동합니다
            </span>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
              <tr>
                <th className="px-5 py-3">{stats.summaryColumnLabel}</th>
                <th className="px-4 py-3 text-right">강좌수</th>
                <th className="px-4 py-3 text-right">총 수강인원</th>
                <th className="px-4 py-3 text-right">총 정원</th>
                <th className="px-4 py-3 text-right">평균 수강률</th>
                <th className="px-4 py-3 text-right">원어강의</th>
                <th className="px-5 py-3 text-right">평균 학점</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {stats.summaryRows.map((row) => (
                <tr
                  key={row.key}
                  onClick={() => {
                    if (row.targetMenu) {
                      handleSelectWithReset(row.targetMenu);
                    }
                  }}
                  className={
                    row.targetMenu
                      ? "cursor-pointer transition-colors hover:bg-slate-50"
                      : ""
                  }
                >
                  <td className="px-5 py-3 font-semibold text-slate-800">
                    {row.label}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-slate-700">
                    {row.courseCount.toLocaleString("ko-KR")}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-slate-700">
                    {row.totalEnrollment.toLocaleString("ko-KR")}명
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-slate-500">
                    {row.totalCapacity.toLocaleString("ko-KR")}명
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    <span className="inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                      {row.avgFillRate}%
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-slate-600">
                    {row.foreignCount.toLocaleString("ko-KR")} ({row.foreignRate}
                    %)
                  </td>
                  <td className="px-5 py-3 text-right tabular-nums text-slate-600">
                    {row.avgCredit}학점
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 상세 강좌 정보 */}
      <section className="rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              상세 강좌 정보
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
              총 {searchedCourses.length.toLocaleString("ko-KR")}강좌
            </p>
          </div>

          <input
            type="search"
            value={tableQuery}
            onChange={(e) => {
              setTableQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="과목명, 학수번호, 교수명 검색..."
            aria-label="상세 강좌 검색"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#014697] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#014697]/15 sm:w-72"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
              <tr>
                <th className="px-4 py-3">학수번호</th>
                <th className="px-4 py-3">교과목명</th>
                <th className="px-4 py-3">대학(원) · 학과(부)</th>
                <th className="px-3 py-3 text-center">학년</th>
                <th className="px-3 py-3">이수구분</th>
                <th className="px-3 py-3 text-center">학점</th>
                <th className="px-3 py-3">담당교수</th>
                <th className="px-3 py-3">수업유형</th>
                <th className="px-3 py-3">시간표</th>
                <th className="px-3 py-3 text-right">수강/정원</th>
                <th className="px-4 py-3 text-center">원어</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pagedCourses.length === 0 ? (
                <tr>
                  <td
                    colSpan={11}
                    className="px-4 py-10 text-center text-sm text-slate-400"
                  >
                    조건에 해당하는 강좌가 없습니다.
                  </td>
                </tr>
              ) : (
                pagedCourses.map((course) => {
                  const fillRate =
                    course.정원 > 0
                      ? Math.round((course.수강 / course.정원) * 100)
                      : 0;
                  const departmentUrl =
    selectedMenu.type === "department" && selectedMenu.college !== "교양"
      ? DEPARTMENT_URLS[selectedMenu.department]
      : undefined;

  return (
                    <tr key={course.순번} className="hover:bg-slate-50/80">
                      <td className="px-4 py-2.5 font-mono text-xs text-slate-500">
                        {course.학수번호}
                      </td>
                      <td className="px-4 py-2.5 font-semibold text-slate-900">
                        {course.교과목명}
                      </td>
                      <td className="px-4 py-2.5 text-slate-600">
                        {course["대학(원)"]} · {course["학과(부)"]}
                      </td>
                      <td className="px-3 py-2.5 text-center text-slate-600">
                        {course.학년}
                      </td>
                      <td className="px-3 py-2.5">
                        <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                          {course.이수구분}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-center tabular-nums text-slate-700">
                        {course.학점}
                      </td>
                      <td className="px-3 py-2.5 text-slate-700">
                        {course.담당교수}
                      </td>
                      <td className="px-3 py-2.5 text-xs text-slate-600">
                        {course.수업유형}
                      </td>
                      <td
                        className="max-w-[220px] truncate px-3 py-2.5 text-xs text-slate-500"
                        title={course["시간표(시간)"] ?? "미지정"}
                      >
                        {course["시간표(시간)"] ?? "미지정"}
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums text-slate-700">
                        {course.수강}/{course.정원}{" "}
                        <span className="text-xs text-slate-400">
                          ({fillRate}%)
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-center">
                        {course.원어강의 === "Y" ? (
                          <span className="inline-flex rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                            Y
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">N</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* 페이지네이션 */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-200 px-5 py-3 text-xs text-slate-600">
            <span className="tabular-nums">
              {safePage} / {totalPages} 페이지
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="rounded-md border border-slate-200 px-3 py-1 font-medium hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                이전
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                className="rounded-md border border-slate-200 px-3 py-1 font-medium hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                다음
              </button>
            </div>
          </div>
        )}
      </section>

      {/* AI 강의 분석 모달 */}
      {aiModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
          onClick={() => setAiModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ai-analysis-title"
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl border border-slate-200 bg-white shadow-xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-6 py-4">
              <div>
                <h3
                  id="ai-analysis-title"
                  className="text-base font-bold text-slate-900"
                >
                  AI 강의 분석 보고서
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  {selectedMenu.type === "all"
                    ? "전체 교과목"
                    : selectedMenu.type === "college"
                      ? selectedMenu.college
                      : `${selectedMenu.college} · ${selectedMenu.department}`}{" "}
                  · Gemini 3.1 Flash-Lite
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAiModalOpen(false)}
                aria-label="닫기"
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {isAnalyzing ? (
                <div className="flex flex-col items-center justify-center py-14 text-center">
                  <div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-[#014697]" />
                  <p className="mt-4 text-sm font-semibold text-slate-800">
                    AI가 교과목 데이터를 분석하고 있습니다...
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Supabase 실제 교과목 데이터를 기반으로 보고서를 생성 중입니다.
                  </p>
                </div>
              ) : analysisError ? (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                  {analysisError}
                </div>
              ) : analysisMarkdown ? (
                <MarkdownViewer content={analysisMarkdown} />
              ) : null}
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-slate-100 px-6 py-3.5">
              <button
                type="button"
                onClick={handleDownloadMarkdown}
                disabled={isAnalyzing || !analysisMarkdown}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#014697] bg-white px-3.5 py-2 text-xs font-semibold text-[#014697] transition-colors hover:bg-[#014697]/5 disabled:cursor-not-allowed disabled:opacity-40"
              >
                MD 파일 다운로드
              </button>
              <button
                type="button"
                onClick={() => setAiModalOpen(false)}
                className="rounded-lg bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
