"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { COURSE_MENU_GROUPS } from "@/lib/data/course-menu";
import type { SelectedMenu } from "@/lib/types/course";

interface SidebarMenuProps {
  selectedMenu: SelectedMenu;
  onSelectMenu: (menu: SelectedMenu) => void;
}

export function SidebarMenu({
  selectedMenu,
  onSelectMenu,
}: SidebarMenuProps) {
  const [expandedColleges, setExpandedColleges] = useState<Set<string>>(
    () => new Set(COURSE_MENU_GROUPS.map((group) => group.college))
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredGroups = useMemo(() => {
    if (!normalizedQuery) {
      return COURSE_MENU_GROUPS;
    }

    return COURSE_MENU_GROUPS.flatMap((group) => {
      const collegeMatches = group.college
        .toLowerCase()
        .includes(normalizedQuery);
      if (collegeMatches) {
        return [group];
      }

      const matchingDepartments = group.departments.filter((department) =>
        department.toLowerCase().includes(normalizedQuery)
      );

      if (matchingDepartments.length === 0) {
        return [];
      }

      return [
        {
          college: group.college,
          departments: matchingDepartments,
        },
      ];
    });
  }, [normalizedQuery]);

  const toggleCollege = (college: string) => {
    setExpandedColleges((prev) => {
      const next = new Set(prev);
      if (next.has(college)) {
        next.delete(college);
      } else {
        next.add(college);
      }
      return next;
    });
  };

  const handleSelectAll = () => {
    onSelectMenu({ type: "all" });
    setMobileOpen(false);
  };

  const handleSelectCollege = (college: string) => {
    onSelectMenu({ type: "college", college });
    setMobileOpen(false);
  };

  const handleSelectDepartment = (college: string, department: string) => {
    onSelectMenu({ type: "department", college, department });
    setMobileOpen(false);
  };

  const isAllSelected = selectedMenu.type === "all";

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white text-slate-800">
      {/* 최상단 인천대학교 브랜드 헤더 */}
      <div className="border-b border-slate-200 bg-[#6F8EC9] px-5 py-4 text-white">
        <div className="flex items-center gap-3.5">
          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-[#014697] ring-1 ring-white/25">
            <Image
              src="/INU.png"
              alt="인천대학교 로고"
              fill
              sizes="44px"
              className="object-cover"
              priority
            />
          </div>
          <div className="min-w-0">
            <p className="text-base font-bold tracking-tight text-white">
              인천대학교
            </p>
            <p className="mt-0.5 text-xs font-medium text-amber-300">
              26-2학기
            </p>
          </div>
        </div>
      </div>

      {/* 대학/학과 검색창 및 전체 메뉴 */}
      <div className="border-b border-slate-200 px-3 py-3 space-y-2">
        <div className="relative">
          <svg
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z"
              clipRule="evenodd"
            />
          </svg>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="대학 또는 학과명 검색..."
            aria-label="대학 또는 학과명 검색"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-8 pl-9 text-[13px] text-slate-800 placeholder:text-slate-400 focus:border-[#014697] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#014697]/15"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="검색어 지우기"
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-600"
            >
              <svg
                className="h-3.5 w-3.5"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
              </svg>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={handleSelectAll}
          aria-current={isAllSelected ? "page" : undefined}
          className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[13.5px] font-semibold transition-colors ${
            isAllSelected
              ? "bg-[#6F8EC9] text-white shadow-xs"
              : "text-slate-800 hover:bg-slate-100"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
              isAllSelected ? "bg-amber-300" : "bg-[#014697]"
            }`}
          />
          <span>전체</span>
          <span
            className={`ml-auto text-[11px] font-medium ${
              isAllSelected ? "text-white/80" : "text-slate-400"
            }`}
          >
            전체 교과목
          </span>
        </button>
      </div>

      {/* 사이드 메뉴 목록 */}
      <nav
        aria-label="대학 및 학과별 교과목 메뉴"
        className="flex-1 overflow-y-auto px-3 py-3"
      >
        {filteredGroups.length === 0 ? (
          <p className="px-2.5 py-6 text-center text-[13px] text-slate-400">
            일치하는 대학 또는 학과가 없습니다.
          </p>
        ) : (
          <ul className="space-y-1.5">
            {filteredGroups.map((group) => {
              const isExpanded =
                normalizedQuery.length > 0 ||
                expandedColleges.has(group.college);
              const isCollegeSelected =
                selectedMenu.type === "college" &&
                selectedMenu.college === group.college;

              return (
                <li key={group.college}>
                  <div
                    className={`flex items-center rounded-lg transition-colors ${
                      isCollegeSelected
                        ? "bg-[#014697]/10 text-[#014697]"
                        : "text-slate-800 hover:bg-slate-100"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectCollege(group.college)}
                      aria-current={isCollegeSelected ? "page" : undefined}
                      className="flex min-w-0 flex-1 items-center gap-2 px-2.5 py-2 text-left text-[13.5px] font-semibold"
                    >
                      <span
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                          isCollegeSelected ? "bg-[#014697]" : "bg-amber-500"
                        }`}
                      />
                      <span className="truncate">{group.college}</span>
                      <span className="ml-auto shrink-0 rounded-full bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-500">
                        {group.departments.length}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleCollege(group.college)}
                      aria-expanded={isExpanded}
                      aria-label={`${group.college} 소속 학과 ${
                        isExpanded ? "접기" : "펼치기"
                      }`}
                      className="mr-1 rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-700"
                    >
                      <svg
                        className={`h-3.5 w-3.5 transition-transform duration-150 ${
                          isExpanded ? "rotate-0" : "-rotate-90"
                        }`}
                        viewBox="0 0 20 20"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path
                          fillRule="evenodd"
                          d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </button>
                  </div>

                  {isExpanded && (
                    <ul className="mt-1 ml-3.5 space-y-0.5 border-l border-slate-200 pl-2.5">
                      {group.departments.map((department) => {
                        const isDeptSelected =
                          selectedMenu.type === "department" &&
                          selectedMenu.college === group.college &&
                          selectedMenu.department === department;

                        return (
                          <li key={`${group.college}-${department}`}>
                            <button
                              type="button"
                              onClick={() =>
                                handleSelectDepartment(
                                  group.college,
                                  department
                                )
                              }
                              aria-current={isDeptSelected ? "page" : undefined}
                              className={`w-full rounded-md px-2.5 py-1.5 text-left text-[13px] transition-colors ${
                                isDeptSelected
                                  ? "bg-[#014697] font-semibold text-white shadow-xs"
                                  : "font-normal text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                              }`}
                            >
                              {department}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </nav>
    </div>
  );

  return (
    <>
      {/* 모바일 상단 바 */}
      <div className="fixed inset-x-0 top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-[#6F8EC9] px-4 py-2.5 text-white lg:hidden">
        <div className="flex items-center gap-2.5">
          <div className="relative h-8 w-8 overflow-hidden rounded-md ring-1 ring-white/25">
            <Image
              src="/INU.png"
              alt="인천대학교 로고"
              fill
              sizes="32px"
              className="object-cover"
              priority
            />
          </div>
          <div>
            <p className="text-sm font-bold leading-tight">인천대학교</p>
            <p className="text-[11px] font-medium text-amber-300">
              26-2학기
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="메뉴 열기/닫기"
          className="rounded-md p-2 text-white/90 hover:bg-white/10"
        >
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            {mobileOpen ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 6h16M4 12h16M4 18h16"
              />
            )}
          </svg>
        </button>
      </div>

      {/* 모바일 오버레이 드로어 */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-50 h-full w-72 border-r border-slate-200 bg-white shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* 데스크톱 고정 사이드바 */}
      <aside className="hidden h-screen w-72 shrink-0 border-r border-slate-200 bg-white lg:sticky lg:top-0 lg:block xl:w-80">
        {sidebarContent}
      </aside>
    </>
  );
}
