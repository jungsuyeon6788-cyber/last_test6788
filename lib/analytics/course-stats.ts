import { COURSE_MENU_GROUPS } from "@/lib/data/course-menu";
import type { CourseRecord, SelectedMenu } from "@/lib/types/course";

const DAYS_ORDER = ["월", "화", "수", "목", "금", "토"] as const;

export interface CountStatItem {
  label: string;
  value: number;
  ratio: number;
  extraLabel?: string;
}

export interface CategoryEnrollmentStatItem {
  label: string;
  avgEnrollment: number;
  totalEnrollment: number;
  courseCount: number;
}

export interface ProfessorStatItem {
  label: string;
  value: number;
  totalEnrollment: number;
  ratio: number;
}

export interface TimeSlotStatItem {
  hour: string;
  label: string;
  value: number;
  ratio: number;
}

export interface SummaryAnalysisRow {
  key: string;
  label: string;
  courseCount: number;
  totalEnrollment: number;
  totalCapacity: number;
  avgFillRate: number;
  foreignCount: number;
  foreignRate: number;
  avgCredit: number;
  targetMenu?: SelectedMenu;
}

export interface DashboardStats {
  totalCourses: number;
  totalEnrollment: number;
  totalCapacity: number;
  avgFillRate: number;
  overallFillRate: number;
  foreignLanguageCount: number;
  foreignLanguageRate: number;
  unscheduledCount: number;
  byCategoryCount: CountStatItem[];
  byCategoryAvgEnrollment: CategoryEnrollmentStatItem[];
  byTeachingMethod: CountStatItem[];
  byCreditRatio: CountStatItem[];
  topProfessors: ProfessorStatItem[];
  byDayOfWeek: CountStatItem[];
  byTimeSlot: TimeSlotStatItem[];
  summaryTitle: string;
  summaryColumnLabel: string;
  summaryRows: SummaryAnalysisRow[];
}

export function filterCourses(
  courses: readonly CourseRecord[],
  selectedMenu: SelectedMenu
): CourseRecord[] {
  if (selectedMenu.type === "all") {
    return [...courses];
  }
  if (selectedMenu.type === "college") {
    return courses.filter(
      (course) => course["대학(원)"] === selectedMenu.college
    );
  }
  return courses.filter(
    (course) =>
      course["대학(원)"] === selectedMenu.college &&
      course["학과(부)"] === selectedMenu.department
  );
}

/**
 * `[15-119:화(13:30~14:45),목(13:30~14:45)]` 형식에서 요일 목록을 중복 없이 추출합니다.
 */
export function parseCourseDays(scheduleTime: string | null): string[] {
  if (!scheduleTime) return [];
  const matches = scheduleTime.match(/[월화수목금토일](?=\(\d{2}:\d{2}~)/g);
  if (!matches) return [];
  return Array.from(new Set(matches));
}

/**
 * 시간표 문자열에서 수업 시작 시간대(`07`~`22`)를 강좌당 중복 없이 추출합니다.
 */
export function parseCourseStartHours(scheduleTime: string | null): string[] {
  if (!scheduleTime) return [];
  const hours = new Set<string>();
  const regex = /\((\d{2}):\d{2}~\d{2}:\d{2}\)/g;
  for (const match of scheduleTime.matchAll(regex)) {
    hours.add(match[1]);
  }
  return Array.from(hours);
}

function roundToOne(num: number): number {
  return Math.round(num * 10) / 10;
}

function buildSummaryRow(
  key: string,
  label: string,
  groupCourses: readonly CourseRecord[],
  targetMenu?: SelectedMenu
): SummaryAnalysisRow {
  const courseCount = groupCourses.length;
  let totalEnrollment = 0;
  let totalCapacity = 0;
  let fillRateSum = 0;
  let fillRateCount = 0;
  let foreignCount = 0;
  let creditSum = 0;

  for (const course of groupCourses) {
    const enrolled = course.수강 ?? 0;
    const capacity = course.정원 ?? 0;
    totalEnrollment += enrolled;
    totalCapacity += capacity;
    if (capacity > 0) {
      fillRateSum += (enrolled / capacity) * 100;
      fillRateCount += 1;
    }
    if (course.원어강의 === "Y") {
      foreignCount += 1;
    }
    creditSum += course.학점 ?? 0;
  }

  return {
    key,
    label,
    courseCount,
    totalEnrollment,
    totalCapacity,
    avgFillRate: fillRateCount > 0 ? roundToOne(fillRateSum / fillRateCount) : 0,
    foreignCount,
    foreignRate: courseCount > 0 ? roundToOne((foreignCount / courseCount) * 100) : 0,
    avgCredit: courseCount > 0 ? roundToOne(creditSum / courseCount) : 0,
    targetMenu,
  };
}

export function computeDashboardStats(
  filteredCourses: readonly CourseRecord[],
  selectedMenu: SelectedMenu
): DashboardStats {
  const totalCourses = filteredCourses.length;

  let totalEnrollment = 0;
  let totalCapacity = 0;
  let fillRateSum = 0;
  let fillRateCount = 0;
  let foreignLanguageCount = 0;
  let unscheduledCount = 0;

  const categoryMap = new Map<
    string,
    { count: number; totalEnrollment: number }
  >();
  const methodMap = new Map<string, number>();
  const creditMap = new Map<number, number>();
  const professorMap = new Map<
    string,
    { count: number; totalEnrollment: number }
  >();
  const dayMap = new Map<string, number>(DAYS_ORDER.map((day) => [day, 0]));
  const hourMap = new Map<string, number>();

  for (const course of filteredCourses) {
    const enrolled = course.수강 ?? 0;
    const capacity = course.정원 ?? 0;

    totalEnrollment += enrolled;
    totalCapacity += capacity;

    if (capacity > 0) {
      fillRateSum += (enrolled / capacity) * 100;
      fillRateCount += 1;
    }
    if (course.원어강의 === "Y") {
      foreignLanguageCount += 1;
    }

    const category = course.이수구분 || "기타";
    const prevCategory = categoryMap.get(category) ?? {
      count: 0,
      totalEnrollment: 0,
    };
    categoryMap.set(category, {
      count: prevCategory.count + 1,
      totalEnrollment: prevCategory.totalEnrollment + enrolled,
    });

    const method = course.수업유형 || "미지정";
    methodMap.set(method, (methodMap.get(method) ?? 0) + 1);

    const credit = course.학점 ?? 0;
    creditMap.set(credit, (creditMap.get(credit) ?? 0) + 1);

    const professor = course.담당교수?.trim();
    if (professor) {
      const prevProf = professorMap.get(professor) ?? {
        count: 0,
        totalEnrollment: 0,
      };
      professorMap.set(professor, {
        count: prevProf.count + 1,
        totalEnrollment: prevProf.totalEnrollment + enrolled,
      });
    }

    const days = parseCourseDays(course["시간표(시간)"]);
    const hours = parseCourseStartHours(course["시간표(시간)"]);
    if (days.length === 0 && hours.length === 0) {
      unscheduledCount += 1;
    }
    for (const day of days) {
      dayMap.set(day, (dayMap.get(day) ?? 0) + 1);
    }
    for (const hour of hours) {
      hourMap.set(hour, (hourMap.get(hour) ?? 0) + 1);
    }
  }

  const avgFillRate =
    fillRateCount > 0 ? roundToOne(fillRateSum / fillRateCount) : 0;
  const overallFillRate =
    totalCapacity > 0 ? roundToOne((totalEnrollment / totalCapacity) * 100) : 0;
  const foreignLanguageRate =
    totalCourses > 0
      ? roundToOne((foreignLanguageCount / totalCourses) * 100)
      : 0;

  const sortedCategories = Array.from(categoryMap.entries()).sort(
    (a, b) => b[1].count - a[1].count
  );

  const byCategoryCount: CountStatItem[] = sortedCategories.map(
    ([label, stat]) => ({
      label,
      value: stat.count,
      ratio: totalCourses > 0 ? roundToOne((stat.count / totalCourses) * 100) : 0,
    })
  );

  const byCategoryAvgEnrollment: CategoryEnrollmentStatItem[] =
    sortedCategories.map(([label, stat]) => ({
      label,
      avgEnrollment:
        stat.count > 0 ? roundToOne(stat.totalEnrollment / stat.count) : 0,
      totalEnrollment: stat.totalEnrollment,
      courseCount: stat.count,
    }));

  // 수업방법 유형 분포: 상위 5개 + 나머지 '기타' 통합
  const sortedMethods = Array.from(methodMap.entries()).sort(
    (a, b) => b[1] - a[1]
  );
  const byTeachingMethod: CountStatItem[] = [];
  if (sortedMethods.length <= 5) {
    for (const [label, count] of sortedMethods) {
      byTeachingMethod.push({
        label,
        value: count,
        ratio: totalCourses > 0 ? roundToOne((count / totalCourses) * 100) : 0,
      });
    }
  } else {
    const top5 = sortedMethods.slice(0, 5);
    const others = sortedMethods.slice(5);
    const othersCount = others.reduce((acc, [, c]) => acc + c, 0);
    for (const [label, count] of top5) {
      byTeachingMethod.push({
        label,
        value: count,
        ratio: totalCourses > 0 ? roundToOne((count / totalCourses) * 100) : 0,
      });
    }
    byTeachingMethod.push({
      label: `기타 (${others.length}종)`,
      value: othersCount,
      ratio:
        totalCourses > 0 ? roundToOne((othersCount / totalCourses) * 100) : 0,
      extraLabel: others
        .slice(0, 4)
        .map(([name, c]) => `${name} ${c}`)
        .join(", "),
    });
  }

  const byCreditRatio: CountStatItem[] = Array.from(creditMap.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([credit, count]) => ({
      label: `${credit}학점`,
      value: count,
      ratio: totalCourses > 0 ? roundToOne((count / totalCourses) * 100) : 0,
    }));

  const topProfessors: ProfessorStatItem[] = Array.from(professorMap.entries())
    .sort((a, b) => {
      if (b[1].count !== a[1].count) return b[1].count - a[1].count;
      return b[1].totalEnrollment - a[1].totalEnrollment;
    })
    .slice(0, 8)
    .map(([label, stat]) => ({
      label,
      value: stat.count,
      totalEnrollment: stat.totalEnrollment,
      ratio: totalCourses > 0 ? roundToOne((stat.count / totalCourses) * 100) : 0,
    }));

  const byDayOfWeek: CountStatItem[] = DAYS_ORDER.map((day) => {
    const count = dayMap.get(day) ?? 0;
    return {
      label: `${day}요일`,
      value: count,
      ratio: totalCourses > 0 ? roundToOne((count / totalCourses) * 100) : 0,
    };
  });

  const sortedHours = Array.from(hourMap.keys()).sort();
  const minHour = sortedHours.length > 0 ? Number(sortedHours[0]) : 9;
  const maxHour =
    sortedHours.length > 0 ? Number(sortedHours[sortedHours.length - 1]) : 18;

  const byTimeSlot: TimeSlotStatItem[] = [];
  for (let h = minHour; h <= maxHour; h++) {
    const key = String(h).padStart(2, "0");
    const count = hourMap.get(key) ?? 0;
    byTimeSlot.push({
      hour: key,
      label: `${key}시`,
      value: count,
      ratio: totalCourses > 0 ? roundToOne((count / totalCourses) * 100) : 0,
    });
  }

  // 요약 테이블: 전체 -> 대학별 요약 / 특정 대학 -> 소속 학과별 요약 / 특정 학과 -> 이수구분별 요약
  let summaryTitle = "대학별 강좌 분석 요약";
  let summaryColumnLabel = "대학(원)";
  let summaryRows: SummaryAnalysisRow[] = [];

  if (selectedMenu.type === "all") {
    const collegeGroups = new Map<string, CourseRecord[]>();
    for (const course of filteredCourses) {
      const col = course["대학(원)"];
      const list = collegeGroups.get(col) ?? [];
      list.push(course);
      collegeGroups.set(col, list);
    }

    summaryRows = COURSE_MENU_GROUPS.flatMap((group) => {
      const groupCourses = collegeGroups.get(group.college) ?? [];
      if (groupCourses.length === 0) return [];
      return [
        buildSummaryRow(group.college, group.college, groupCourses, {
          type: "college",
          college: group.college,
        }),
      ];
    });
  } else if (selectedMenu.type === "college") {
    summaryTitle = `${selectedMenu.college} 학과별 강좌 분석 요약`;
    summaryColumnLabel = "학과(부)";
    const deptGroups = new Map<string, CourseRecord[]>();
    for (const course of filteredCourses) {
      const dept = course["학과(부)"];
      const list = deptGroups.get(dept) ?? [];
      list.push(course);
      deptGroups.set(dept, list);
    }

    const menuGroup = COURSE_MENU_GROUPS.find(
      (g) => g.college === selectedMenu.college
    );
    const orderedDepts = menuGroup
      ? menuGroup.departments
      : Array.from(deptGroups.keys());

    summaryRows = orderedDepts.flatMap((dept) => {
      const groupCourses = deptGroups.get(dept) ?? [];
      if (groupCourses.length === 0) return [];
      return [
        buildSummaryRow(dept, dept, groupCourses, {
          type: "department",
          college: selectedMenu.college,
          department: dept,
        }),
      ];
    });
  } else {
    summaryTitle = `${selectedMenu.department} 이수구분별 분석 요약`;
    summaryColumnLabel = "이수구분";
    const catGroups = new Map<string, CourseRecord[]>();
    for (const course of filteredCourses) {
      const cat = course.이수구분 || "기타";
      const list = catGroups.get(cat) ?? [];
      list.push(course);
      catGroups.set(cat, list);
    }
    summaryRows = Array.from(catGroups.entries())
      .sort((a, b) => b[1].length - a[1].length)
      .map(([cat, list]) => buildSummaryRow(cat, cat, list));
  }

  return {
    totalCourses,
    totalEnrollment,
    totalCapacity,
    avgFillRate,
    overallFillRate,
    foreignLanguageCount,
    foreignLanguageRate,
    unscheduledCount,
    byCategoryCount,
    byCategoryAvgEnrollment,
    byTeachingMethod,
    byCreditRatio,
    topProfessors,
    byDayOfWeek,
    byTimeSlot,
    summaryTitle,
    summaryColumnLabel,
    summaryRows,
  };
}
