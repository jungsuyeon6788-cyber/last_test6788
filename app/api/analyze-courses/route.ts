import { google } from "@ai-sdk/google";
import { generateText } from "ai";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  computeDashboardStats,
  filterCourses,
} from "@/lib/analytics/course-stats";
import { getAllCourses } from "@/lib/data/courses";
import type { SelectedMenu } from "@/lib/types/course";

const selectedMenuSchema: z.ZodType<SelectedMenu> = z.discriminatedUnion("type", [
  z.object({ type: z.literal("all") }),
  z.object({ type: z.literal("college"), college: z.string().min(1) }),
  z.object({
    type: z.literal("department"),
    college: z.string().min(1),
    department: z.string().min(1),
  }),
]);

const requestSchema = z.object({
  selectedMenu: selectedMenuSchema,
});

function formatScopeLabel(selectedMenu: SelectedMenu): string {
  if (selectedMenu.type === "all") return "전체 교과목";
  if (selectedMenu.type === "college") return selectedMenu.college;
  return `${selectedMenu.college} ${selectedMenu.department}`;
}

export async function POST(request: Request) {
  try {
    if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
      return NextResponse.json(
        { error: "서버에 GOOGLE_GENERATIVE_AI_API_KEY가 설정되어 있지 않습니다." },
        { status: 500 }
      );
    }

    const body = await request.json();
    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "잘못된 요청 형식입니다." },
        { status: 400 }
      );
    }

    const { selectedMenu } = parsed.data;
    const allCourses = await getAllCourses();
    const filteredCourses = filterCourses(allCourses, selectedMenu);

    if (filteredCourses.length === 0) {
      return NextResponse.json(
        { error: "선택한 범위에 해당하는 교과목 데이터가 없습니다." },
        { status: 404 }
      );
    }

    const stats = computeDashboardStats(filteredCourses, selectedMenu);
    const scopeLabel = formatScopeLabel(selectedMenu);

    const dataContext = {
      분석대상: scopeLabel,
      학기: "2026년 2학기",
      핵심지표: {
        총강좌수: stats.totalCourses,
        총수강인원: stats.totalEnrollment,
        총정원: stats.totalCapacity,
        강좌별평균수강률_퍼센트: stats.avgFillRate,
        전체정원대비충원율_퍼센트: stats.overallFillRate,
        원어강의수: stats.foreignLanguageCount,
        원어강의비율_퍼센트: stats.foreignLanguageRate,
        시간표미지정강좌수: stats.unscheduledCount,
      },
      이수구분별현황: stats.byCategoryAvgEnrollment.map((c) => ({
        이수구분: c.label,
        강좌수: c.courseCount,
        총수강인원: c.totalEnrollment,
        평균수강인원: c.avgEnrollment,
      })),
      수업방법유형분포: stats.byTeachingMethod.map((m) => ({
        유형: m.label,
        강좌수: m.value,
        비율_퍼센트: m.ratio,
      })),
      학점구성비율: stats.byCreditRatio.map((cr) => ({
        학점: cr.label,
        강좌수: cr.value,
        비율_퍼센트: cr.ratio,
      })),
      담당교수별강좌수_Top8: stats.topProfessors.map((p) => ({
        교수명: p.label,
        강좌수: p.value,
        총수강인원: p.totalEnrollment,
      })),
      요일별강좌수: stats.byDayOfWeek.map((d) => ({
        요일: d.label,
        강좌수: d.value,
        비율_퍼센트: d.ratio,
      })),
      시간대별강좌수: stats.byTimeSlot
        .filter((t) => t.value > 0)
        .map((t) => ({
          시간대: t.label,
          강좌수: t.value,
          비율_퍼센트: t.ratio,
        })),
      세부요약: stats.summaryRows.slice(0, 15).map((r) => ({
        구분: r.label,
        강좌수: r.courseCount,
        총수강인원: r.totalEnrollment,
        평균수강률_퍼센트: r.avgFillRate,
        원어강의비율_퍼센트: r.foreignRate,
      })),
    };

    const { text } = await generateText({
      model: google("gemini-3.1-flash-lite-preview"),
      system:
        "당신은 인천대학교 2026학년도 2학기 교과목 데이터를 분석하는 대학 교육과정 데이터 분석가입니다. " +
        "제공된 실제 Supabase 교과목 통계 데이터만을 근거로 한국어 Markdown 보고서를 작성하세요. " +
        "데이터에 없는 사실이나 수치를 추측하지 마세요. " +
        "제목(#, ##), 핵심 요약, 이수구분 및 수업유형 특징, 시간표(요일/시간대) 집중도, 원어강의 및 수강률 인사이트, 시사점 및 제언 순으로 구조화해 가독성 높게 작성하세요.",
      prompt: `다음은 인천대학교 2026-2학기 [${scopeLabel}]의 실제 교과목 집계 데이터입니다.\n\n\`\`\`json\n${JSON.stringify(
        dataContext,
        null,
        2
      )}\n\`\`\`\n\n위 데이터를 바탕으로 한국어 Markdown 형식의 강의 현황 분석 보고서를 작성해 주세요.`,
    });

    return NextResponse.json({
      markdown: text,
      scopeLabel,
    });
  } catch (error) {
    console.error("AI course analysis error:", error);
    const message =
      error instanceof Error ? error.message : String(error);
    if (
      message.includes("API key not valid") ||
      message.includes("UNAUTHENTICATED") ||
      message.includes("401")
    ) {
      return NextResponse.json(
        {
          error:
            "Gemini API 키(GOOGLE_GENERATIVE_AI_API_KEY)가 유효하지 않습니다. .env.local의 API 키를 확인한 뒤 개발 서버를 재시작해 주세요.",
        },
        { status: 401 }
      );
    }
    return NextResponse.json(
      { error: "AI 강의 분석 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요." },
      { status: 500 }
    );
  }
}
