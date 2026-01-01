import z from "zod";

export const UniversityRankQueryInput = z.object({
  page: z.number().min(1).default(1), // 页码，默认为 1
  limit: z.number().min(10).max(20).default(10), // 每页数量，默认为 10，最大 100
  weight: z.object({
    // reputation: z.number().default(0.15),
    // academic: z.number().default(0.7),
    // funding: z.number().default(0.05),
    // faculty: z.number().default(0.05),
    // alumni: z.number().default(0.05),
    reputation: z.number().default(0),
    academic: z.number().default(0),
    funding: z.number().default(0),
    faculty: z.number().default(0),
    alumni: z.number().default(0),
  }),
  language: z.string().default("en"),
  region: z.string().nullable(),
  continents: z.array(z.string()).nullable(),
  countries: z.array(z.string()).nullable(),
  searchTerm: z.string().nullable(),
  discipline: z.string().nullable(),
})

export interface PaginatedResponse<T> {
  /**
   * 当前页的数据列表
   */
  list: T[];
  /**
   * 分页相关的信息
   */
  pagination: {
    /**
     * 数据总条目数
     */
    totalItems: number;
    /**
     * 总页数
     */
    totalPages: number;
    /**
     * 当前页码 (从 1 开始)
     */
    page: number;
    /**
     * 每页条目数
     */
    pageSize: number;
  };
}

export type UniversityRankQueryResult = {
  id: string;
  logo: string;
  name: string;
  countryAlpha2: string;
  continent: string;
  rank: number;
  score: number;
}

export type DisciplineStatsItemZh = {
  name: string;
  num: number;
}

export type DisciplineStatsZh = {
  phd: DisciplineStatsItemZh[];
  master: DisciplineStatsItemZh[];
  subject: DisciplineStatsItemZh[];
}

export type ProvenceScoreZh = Record<string, any>

export interface UsNcesUniversityData {
  id?: string;
  name?: string;
  admission?: { rate?: number; graduation_rate_4yr?: number; graduation_rate_6yr?: number; };
  academics?: {
    sat?: { average?: number; writing_range: [number, number]; reading_range?: [number, number]; math_range?: [number, number]; total_range?: [number, number]; };
    act?: { composite_range?: [number, number]; english_range?: [number, number]; math_range?: [number, number]; writing_range?: [number, number]; };
    retention_rate?: number;
    student_faculty_ratio?: number;
    avg_faculty_salary?: number;
    faculty_alien?: number;
  };
  cost?: {
    tuition?: { in_state?: number; out_of_state?: number; };
    financial_aid?: { pell_grant_rate?: number; federal_loan_rate?: number; };
    average_annual_cost?: number;
    net_price?: number;
    room_and_board?: number;
  };
  diversity?: {
    total_undergrads?: number;
    average_age_of_entry?: number;
    race_distribution?: Array<{ name: string; value: number }>;
    gender_ratio?: number;
    undergraduate_alien?: number;
  };
  majors?: Array<{ name: string; value: number }>;
  outcomes?: {
    earnings?: { median_6yr?: number; median_10yr?: number; };
    median_debt?: number;
    repayment_rate_3yr?: number;
  };
  campus_safety?: UsNcesSecurityData[] | null;
}

export interface UsNcesSecurityData {
  year: string;
  event_type: string;
  value: number;
}

export interface UniversityDetailsResult {
  id: string;
  name: string;
  logo: string;
  globalRank: number;
  links: { url: string; title: string }[];
  inception?: number;
  description: string;
  infoBox: { key: string; value: string }[];
  campusPhotos: { src: string; alt: string }[];
  famousAlumni: Alumnus[];
  news: NewsArticle[];
  socials: SocialLink[];
  onlineCourses: OnlineCourse[];
  location: {
    lat: number;
    lon: number;
    alpha2: string;
  };
  disciplineStatsZh: DisciplineStatsZh | null;
  provinceScoreZh: ProvenceScoreZh[] | null;
  nces: UsNcesUniversityData | null;
}

export interface Alumnus {
  name: string;
  alt: string;
  avatar: string;
}

export interface NewsArticle {
  title: string;
  publisher: string;
  date: string;
  link: string;
}

export interface SocialLink {
  platform: 'meta' | 'facebook' | 'x' | 'linkedin' | 'youtube' | 'bilibili' | 'instagram' | 'weibo';
  url: string;
}

export interface OnlineCourse {
  title: string;
  videoId: string;
  source: 'course_youtube' | 'course_163' | 'course_chinaooc';
  imageUrl: string;
  courseUrl: string;
}


export interface FilterOptions {
  region: 'global' | 'regions' | 'continents';
  selectedCountries: string[];
  selectedContinents: string[];
}

export interface WeightConfig {
  parameter: string;
  key: string;
  value: number;
  weight: number;
  enabled: boolean;
}

export type UniversityCompare = {
  id: string;
  logo: string;
  title: string;
  founded: number;
  country: string;
  reputation: number;
  academic: number;
  funding: number;
  faculty: number;
  alumni: number;
};

export type CompareUniversityEntity = {
  id: string
  final_score?: number;
  alumni_score?: number;
  faculty_score?: number;
  funding_score?: number;
  academic_score?: number;
  reputation_score?: number;
  score?: number;
  rank?: number;
  inception?: number;
} & Partial<UniversityRankQueryResult>



// 学科类型字面量联合
export type DisciplineType =
  | "Art"
  | "Biology"
  | "Business"
  | "Chemistry"
  | "Computer science"
  | "Economics"
  | "Engineering"
  | "Engineering disciplines"
  | "Environmental science"
  | "Geography"
  | "Geology"
  | "History"
  | "Materials science"
  | "Mathematics"
  | "Medicine"
  | "Philosophy"
  | "Physics"
  | "Political science"
  | "Psychology"
  | "Sociology"
  | "All";