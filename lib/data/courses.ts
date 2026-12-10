import { createClient } from "@supabase/supabase-js";
import { cacheLife } from "next/cache";
import type { CourseRecord } from "@/lib/types/course";

const COURSE_COLUMNS = [
  "순번",
  "학기",
  '"대학(원)"',
  '"학과(부)"',
  "학년",
  "이수구분",
  "이수영역",
  "학수번호",
  "교과목명",
  '"교과목명(영문)"',
  "담당교수",
  "소속",
  "강의실",
  '"시간표(교시)"',
  '"시간표(시간)"',
  "학점",
  "시수",
  "정원",
  "수강",
  "수업구분",
  "수업유형",
  "성적평가",
  "원어강의",
].join(", ");

/**
 * Supabase `courses` 테이블에서 전체 교과목 데이터를 조회해 캐시합니다.
 * (`courses` 테이블은 RLS가 활성화되어 있으므로 서버 전용 Service Role Key로 조회합니다.)
 */
export async function getAllCourses(): Promise<CourseRecord[]> {
  "use cache";
  cacheLife("hours");

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variable."
    );
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  const allRows: CourseRecord[] = [];
  const pageSize = 1000;

  for (let from = 0; ; from += pageSize) {
    const { data, error } = await supabase
      .from("courses")
      .select(COURSE_COLUMNS)
      .order("순번", { ascending: true })
      .range(from, from + pageSize - 1);

    if (error) {
      throw new Error(`Failed to fetch courses: ${error.message}`);
    }

    const batch = (data ?? []) as unknown as CourseRecord[];
    allRows.push(...batch);

    if (batch.length < pageSize) {
      break;
    }
  }

  return allRows;
}
