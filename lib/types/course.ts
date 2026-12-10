export interface CourseRecord {
  순번: number;
  학기: string;
  "대학(원)": string;
  "학과(부)": string;
  학년: string;
  이수구분: string;
  이수영역: string;
  학수번호: string;
  교과목명: string;
  "교과목명(영문)": string | null;
  담당교수: string;
  소속: string | null;
  강의실: string | null;
  "시간표(교시)": string | null;
  "시간표(시간)": string | null;
  학점: number;
  시수: number;
  정원: number;
  수강: number;
  수업구분: string;
  수업유형: string;
  성적평가: string;
  원어강의: string;
}

export type SelectedMenu =
  | { type: "all" }
  | { type: "college"; college: string }
  | { type: "department"; college: string; department: string };
