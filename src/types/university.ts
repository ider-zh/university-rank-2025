import z from "zod";

export const UniversityRankQueryInput = z.object({
  page: z.number().min(1).default(1), // 页码，默认为 1
  limit: z.number().min(10).max(20).default(10), // 每页数量，默认为 10，最大 100
  weight: z.object({
    reputation: z.number().default(0.15),
    academic: z.number().default(0.7),
    endowment: z.number().default(0.05),
    faculty: z.number().default(0.05),
    alumni: z.number().default(0.05),
  }),
  language: z.string().default("en"),
  region: z.string().nullable(),
  continents: z.array(z.string()).nullable(),
  countries: z.array(z.string()).nullable(),
  searchTerm: z.string().nullable(),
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
  };
}

export interface Alumnus {
  name: string;
  avatar: string;
}

export interface NewsArticle {
  title: string;
  publisher: string;
  date: string;
  link: string;
}

export interface SocialLink {
  platform: 'meta' | 'facebook' | 'x' | 'linkedin' | 'youtube' | 'bilibili' | 'instagram';
  url: string;
}

export interface OnlineCourse {
  title: string;
  videoId: string;
  source: 'youtube' | 'bilibili';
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
