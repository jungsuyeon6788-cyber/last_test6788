/**
 * 인천대학교 공식 학과 안내 페이지(https://www.inu.ac.kr/inu/602/subview.do)에서
 * 확인된 학과(부)별 공식 홈페이지 URL 매핑.
 */
export const DEPARTMENT_URLS: Readonly<Record<string, string>> = {
  // 인문대학
  국어국문학과: "https://korean.inu.ac.kr/",
  영어영문학과: "https://english.inu.ac.kr/",
  독어독문학과: "https://german.inu.ac.kr/",
  불어불문학과: "https://inufrance.inu.ac.kr/",
  일본지역문화학과: "https://unjapan.inu.ac.kr/",
  중어중국학과: "https://inuchina.inu.ac.kr/",

  // 자연과학대학
  수학과: "https://math.inu.ac.kr/",
  물리학과: "https://physics.inu.ac.kr/",
  화학과: "https://chem.inu.ac.kr/",
  패션산업학과: "https://uifashion.inu.ac.kr/",
  해양학과: "https://marine.inu.ac.kr/",

  // 사회과학대학
  사회복지학과: "https://dsw.inu.ac.kr/",
  미디어커뮤니케이션학과: "https://newdays.inu.ac.kr/",
  문헌정보학과: "https://cls.inu.ac.kr/",
  창의인재개발학과: "https://hrd.inu.ac.kr/",

  // 글로벌정경대학
  행정학과: "https://uipa.inu.ac.kr/",
  정치외교학과: "https://politics.inu.ac.kr/",
  경제학과: "https://econ.inu.ac.kr/",
  "경제학과(야)": "https://econ.inu.ac.kr/",
  "Global Trade & Service학부": "https://trade.inu.ac.kr/",
  "무역학부(야)": "https://trade.inu.ac.kr/",
  소비자학과: "https://ccs.inu.ac.kr/",

  // 공과대학
  기계공학과: "https://me.inu.ac.kr/",
  전기공학과: "https://elec.inu.ac.kr/",
  전자공학과: "https://ee.inu.ac.kr/",
  전자공학부: "https://ee.inu.ac.kr/",
  전자공학전공: "https://ee.inu.ac.kr/",
  산업경영공학과: "https://ime.inu.ac.kr/",
  신소재공학과: "https://mse.inu.ac.kr/",
  안전공학과: "https://safety.inu.ac.kr/",
  에너지화학공학과: "https://energy.inu.ac.kr/",
  "바이오-로봇시스템공학과": "https://bio-robot.inu.ac.kr/",

  // 정보기술대학
  컴퓨터공학부: "https://cse.inu.ac.kr/",
  정보통신공학과: "https://ite.inu.ac.kr/",
  임베디드시스템공학과: "https://ese.inu.ac.kr/",

  // 경영대학
  경영학부: "https://biz.inu.ac.kr/",
  데이터과학과: "https://datascience.inu.ac.kr/",
  세무회계학과: "https://tax.inu.ac.kr/",

  // 예술체육대학
  조형예술학부: "https://finearts.inu.ac.kr/",
  한국화전공: "https://finearts.inu.ac.kr/",
  서양화전공: "https://finearts.inu.ac.kr/",
  디자인학부: "https://design.inu.ac.kr/",
  공연예술학과: "https://uipa10.inu.ac.kr/",
  스포츠과학부: "https://inupe.inu.ac.kr/",
  운동건강학부: "https://uiex.inu.ac.kr/",

  // 사범대학
  국어교육과: "https://edukorean.inu.ac.kr/",
  영어교육과: "https://eduenglish.inu.ac.kr/",
  일어교육과: "https://edujapanese.inu.ac.kr/",
  수학교육과: "https://mathedu.inu.ac.kr/",
  체육교육과: "https://eduphysical.inu.ac.kr/",
  유아교육과: "https://ece.inu.ac.kr/",
  역사교육과: "https://eduhistory.inu.ac.kr/",
  윤리교육과: "https://eduethics.inu.ac.kr/",

  // 도시과학대학
  도시행정학과: "https://urban.inu.ac.kr/",
  도시환경공학부: "https://civil.inu.ac.kr/",
  건설환경공학전공: "https://civil.inu.ac.kr/",
  환경공학전공: "https://et.inu.ac.kr/",
  도시공학과: "https://scity.inu.ac.kr/",
  도시건축학부: "https://archi.inu.ac.kr/",
  건축공학전공: "https://archi.inu.ac.kr/",
  도시건축학전공: "https://archi.inu.ac.kr/",

  // 생명과학기술대학
  생명과학부: "https://life.inu.ac.kr/",
  생명과학전공: "https://life.inu.ac.kr/",
  분자의생명전공: "https://life.inu.ac.kr/",
  생명공학부: "https://bioeng.inu.ac.kr/",
  생명공학전공: "https://bioeng.inu.ac.kr/",
  나노바이오공학전공: "https://nanobio.inu.ac.kr/",

  // 융합자유전공대학 / 단과대구분없음 / 법학부
  자유전공학부: "https://clis.inu.ac.kr/",
  동북아국제통상전공: "https://sonas.inu.ac.kr/",
  스마트물류공학전공: "https://slog.inu.ac.kr/",
  IBE전공: "https://ibe.inu.ac.kr",
  법학부: "https://law.inu.ac.kr/",
} as const;
