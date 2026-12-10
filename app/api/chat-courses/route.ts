import { google } from "@ai-sdk/google";
import { generateText } from "ai";
import { NextResponse } from "next/server";
import { z } from "zod";
import { computeDashboardStats } from "@/lib/analytics/course-stats";
import { getAllCourses } from "@/lib/data/courses";
import type { CourseRecord } from "@/lib/types/course";

const messageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().min(1),
});

const requestSchema = z.object({
  messages: z.array(messageSchema).min(1),
});

function findRelevantCourses(
  courses: readonly CourseRecord[],
  query: string,
  limit = 40
): CourseRecord[] {
  const tokens = query
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2);

  if (tokens.length === 0) {
    return courses.slice(0, 20);
  }

  const scored: Array<{ course: CourseRecord; score: number }> = [];

  for (const course of courses) {
    const searchable = [
      course.교과목명,
      course["교과목명(영문)"] ?? "",
      course["대학(원)"],
      course["학과(부)"],
      course.담당교수,
      course.이수구분,
      course.수업유형,
      course.학수번호,
      course["시간표(시간)"] ?? "",
    ]
      .join(" ")
      .toLowerCase();

    let score = 0;
    for (const token of tokens) {
      if (searchable.includes(token)) {
        score += 1;
      }
    }

    if (score > 0) {
      scored.push({ course, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((item) => item.course);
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

    const { messages } = parsed.data;
    const latestUserMessage =
      [...messages].reverse().find((m) => m.role === "user")?.content ?? "";

    const allCourses = await getAllCourses();
    const overallStats = computeDashboardStats(allCourses, { type: "all" });
    const relevantCourses = findRelevantCourses(allCourses, latestUserMessage);

    const contextPayload = {
      전체요약: {
        학기: "2026년 2학기",
        총강좌수: overallStats.totalCourses,
        총수강인원: overallStats.totalEnrollment,
        총정원: overallStats.totalCapacity,
        평균수강률_퍼센트: overallStats.avgFillRate,
        원어강의수: overallStats.foreignLanguageCount,
        원어강의비율_퍼센트: overallStats.foreignLanguageRate,
      },
      단과대학별요약: overallStats.summaryRows.map((r) => ({
        대학: r.label,
        강좌수: r.courseCount,
        총수강인원: r.totalEnrollment,
        평균수강률_퍼센트: r.avgFillRate,
        원어강의비율_퍼센트: r.foreignRate,
      })),
      질문관련교과목샘플: relevantCourses.map((c) => ({
        학수번호: c.학수번호,
        교과목명: c.교과목명,
        대학: c["대학(원)"],
        학과: c["학과(부)"],
        학년: c.학년,
        이수구분: c.이수구분,
        학점: c.학점,
        담당교수: c.담당교수,
        수업유형: c.수업유형,
        시간표: c["시간표(시간)"],
        수강인원: c.수강,
        정원: c.정원,
        원어강의: c.원어강의,
      })),
    };

    const { text } = await generateText({
      model: google("gemini-3.1-flash-lite-preview"),
      system:
        "당신은 인천대학교 2026학년도 2학기 교과목 안내를 돕는 'INU AI 교과목 도우미'입니다. " +
        "반드시 아래 제공된 Supabase `courses` 테이블의 실제 데이터만을 근거로 한국어로 친절하고 정확하게 답변하세요. " +
        "데이터에 없는 강좌나 수치는 추측하지 말고, 확인되지 않는 경우 솔직히 안내하세요.\n\n" +
        `[2026-2학기 교과목 데이터]\n${JSON.stringify(contextPayload)}`,
      messages: messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    });

    return NextResponse.json({ reply: text });
  } catch (error) {
    console.error("AI course chatbot error:", error);
    return NextResponse.json(
      { error: "답변 생성 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요." },
      { status: 500 }
    );
  }
}
