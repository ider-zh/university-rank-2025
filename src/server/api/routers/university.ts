import {
    createTRPCRouter,
    publicProcedure,
} from "~/server/api/trpc";
import { z, } from "zod";
import { sql } from 'drizzle-orm';
import { eq, asc } from "drizzle-orm";
import { universitiesScores, universityCore, universityRegions, } from "~/server/db/schema";
import * as _ from 'radashi'
import { calculateRanking, } from '~/lib/rankUtils';
import type { InputEntity, CategoryWeights, RawMetrics } from '~/lib/rankUtils';
import { simpleCipher } from '~/lib/utils';
import { processInfoBox, type ProcessedInfoBox } from '~/lib/infobox';
import type {
    UniversityRankQueryResult,
    PaginatedResponse,
    UniversityDetailsResult,
    Alumnus,
    NewsArticle,
    OnlineCourse,
    DisciplineStatsZh,
    ProvenceScoreZh,
    UsNcesUniversityData,
    UsNcesSecurityData,
    CompareUniversityEntity
} from '~/types/university';
import { UniversityRankQueryInput, type SocialLink } from '~/types/university';
import type postgres from "postgres";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";

// 查询分学科的逻辑
const getRankListByDiscipline = async (input: z.infer<typeof UniversityRankQueryInput>, db: PostgresJsDatabase<any>) => {
    const { page, limit, weight, language, region, continents, countries, searchTerm, discipline } = input;
    const offset = (page - 1) * limit;

    console.log("discipline rank", discipline)

    /** 1️⃣ 获取所有大学用于评分（不加筛选） **/
    const disciplinePath = sql.raw(`'${discipline}'`);
    const base_sql = sql`
    SELECT 
      x.qid, 
      x.ranks -> 'discipline' -> ${disciplinePath} as rank,
      x.scores -> 'discipline' -> ${disciplinePath} as score,
      y.title_en_wikipedia as name, 
      y.title_zh_wikipedia as name_zh, 
      z.country_official_name_en as country, 
      z.country_code_alpha_2 as alpha2, 
      z.region_name as continent, 
      i.resources as images,
      j.title_zh_baidu,
      k.resources -> 'webp_resize_v1' ->> 'path' as baidu_logo
    FROM dev.university_statistics_and_scores x 
    INNER JOIN dev.university_directory y ON x.qid = y.qid
    LEFT JOIN dev.university_location z ON x.qid = z.qid
    LEFT JOIN dev.university_baidu_baike_information j ON x.qid = j.qid
    LEFT JOIN dev.baidu_baike_images k ON j.baidu_id = k.baidu_id
    LEFT JOIN (
      SELECT DISTINCT ON (qid) qid, resources 
      FROM dev.entity_images
      ORDER BY qid,
        CASE source_flag
          WHEN 'wikipedia' THEN 1
          WHEN 'wikidata-logo' THEN 2
          ELSE 3
        END ASC,
        CASE image_format
            WHEN 'svg' THEN 1      -- 中等优先级
            WHEN 'png'           THEN 2 -- PNG 和 JPG/JPEG 中等优先级
            WHEN 'jpg'           THEN 2
            WHEN 'jpeg'          THEN 2
            WHEN 'gif'          THEN 2
            ELSE 5                     -- 其他格式最低优先级
        END ASC,
         -- 第三优先级：根据格式应用不同的排序规则
        CASE
            -- 规则1: 对于SVG，只关心宽高比是否接近1
            WHEN image_format = 'svg' THEN
                ABS(aspect_ratio - 1)

            -- 规则2: 对于PNG/JPG，使用加权综合分数
            WHEN image_format IN ('png', 'jpg', 'jpeg', 'gif') THEN
                -- 宽高比惩罚 (乘以权重) + 宽度惩罚
                (ABS(aspect_ratio - 1) * 300) + ABS(width - 300)
            
            -- 其他格式不参与此精细排序
            ELSE 9999
        END ASC,
        -- 第四优先级（最终的决胜局）：按创建时间降序
        created_at DESC
    ) i ON x.qid = i.qid
     WHERE x.ranks -> 'discipline' ? ${disciplinePath}
    AND (x.ranks -> 'discipline' -> ${disciplinePath})::numeric < 2000
    AND y.is_excluded = False
    ORDER BY rank
  `;
    const allUniversities = await db.execute(base_sql);

    /** 2️⃣ 构建中间数据结构并打分 **/
    const allEntities: InputEntity[] = allUniversities.map(item => {

        let name = item.name as string
        if (language == "zh" && item.title_zh_baidu) {
            name = item.title_zh_baidu as string
        } else if (language == "zh" && item.name_zh) {
            name = item.name_zh as string
        }

        let logo: string = _.get(item.images, 'webp_resize_v1.path') ?? _.get(item.images, 'original.path');
        if (item.baidu_logo && item.alpha2 === "CN") {
            logo = item.baidu_logo as string;
        }

        return {
            id: simpleCipher.encrypt(item.qid as string),
            name,
            weight: item.stats as Partial<RawMetrics>,
            countryAlpha2: item.alpha2 as string,
            continent: item.continent as string,
            logo,
            score: item.score as number,
            rank: item.rank as number,
        }
    });


    /** 3️⃣ 根据筛选条件过滤评分后的列表 **/
    const filteredEntities = allEntities.filter(entity => {
        if (region === "regions" && countries?.length) {
            if (!countries.includes(entity.countryAlpha2 || "")) return false;
        } else if (region === "continents" && continents?.length) {
            if (!continents.includes(entity.continent || "")) return false;
        }

        if (searchTerm?.length) {
            const lower = searchTerm.toLowerCase();
            if (!entity?.name?.toLowerCase().includes(lower)) return false;
        }

        return true;
    });

    /** 4️⃣ 分页 **/
    const currentList = filteredEntities.slice(offset, offset + limit);
    // console.log(currentList)
    /** 5️⃣ 构建响应 **/
    const queryResult: PaginatedResponse<UniversityRankQueryResult> = {
        list: currentList.map(e => _.omit(e, ["weight"])) as any,
        pagination: {
            totalItems: filteredEntities.length,
            totalPages: Math.ceil(filteredEntities.length / limit),
            page,
            pageSize: limit,
        }
    };

    return queryResult;
}

// 查询分学科的逻辑
const getRankListByDisciplineV2 = async (input: z.infer<typeof UniversityRankQueryInput>, db: PostgresJsDatabase<any>) => {
    const { page, limit, weight, language, region, continents, countries, searchTerm, discipline } = input;
    const offset = (page - 1) * limit;

    console.log("discipline rank", discipline)

    /** 1️⃣ 获取所有大学用于评分（不加筛选） **/
    const disciplinePath = sql.raw(`'${discipline}'`);
    const base_sql = sql`
    SELECT 
      x.qid, 
      x.ranks -> 'discipline' -> ${disciplinePath} as rank,
      x.scores -> 'discipline' -> ${disciplinePath} as score,
      y.title_en_wikipedia as name, 
      y.title_zh_wikipedia as name_zh, 
      z.country_official_name_en as country, 
      z.country_code_alpha_2 as alpha2, 
      z.region_name as continent, 
      i.resources as images,
      j.title_zh_baidu,
      k.resources -> 'webp_resize_v1' ->> 'path' as baidu_logo
    FROM dev.curated_university_rankings x 
    INNER JOIN dev.university_directory y ON x.qid = y.qid
    LEFT JOIN dev.university_location z ON x.qid = z.qid
    LEFT JOIN dev.university_baidu_baike_information j ON x.qid = j.qid
    LEFT JOIN dev.baidu_baike_images k ON j.baidu_id = k.baidu_id
    LEFT JOIN (
      SELECT DISTINCT ON (qid) qid, resources 
      FROM dev.entity_images
      ORDER BY qid,
        CASE source_flag
          WHEN 'wikipedia' THEN 1
          WHEN 'wikidata-logo' THEN 2
          ELSE 3
        END ASC,
        CASE image_format
            WHEN 'svg' THEN 1      -- 中等优先级
            WHEN 'png'           THEN 2 -- PNG 和 JPG/JPEG 中等优先级
            WHEN 'jpg'           THEN 2
            WHEN 'jpeg'          THEN 2
            WHEN 'gif'          THEN 2
            ELSE 5                     -- 其他格式最低优先级
        END ASC,
         -- 第三优先级：根据格式应用不同的排序规则
        CASE
            -- 规则1: 对于SVG，只关心宽高比是否接近1
            WHEN image_format = 'svg' THEN
                ABS(aspect_ratio - 1)

            -- 规则2: 对于PNG/JPG，使用加权综合分数
            WHEN image_format IN ('png', 'jpg', 'jpeg', 'gif') THEN
                -- 宽高比惩罚 (乘以权重) + 宽度惩罚
                (ABS(aspect_ratio - 1) * 300) + ABS(width - 300)
            
            -- 其他格式不参与此精细排序
            ELSE 9999
        END ASC,
        -- 第四优先级（最终的决胜局）：按创建时间降序
        created_at DESC
    ) i ON x.qid = i.qid
     WHERE x.ranks -> 'discipline' ? ${disciplinePath}
    AND (x.ranks -> 'discipline' -> ${disciplinePath})::numeric < 2000
    AND y.is_excluded = False
    ORDER BY rank
  `;
    const allUniversities = await db.execute(base_sql);

    /** 2️⃣ 构建中间数据结构并打分 **/
    const allEntities: InputEntity[] = allUniversities.map(item => {

        let name = item.name as string
        if (language == "zh" && item.title_zh_baidu) {
            name = item.title_zh_baidu as string
        } else if (language == "zh" && item.name_zh) {
            name = item.name_zh as string
        }

        let logo: string = _.get(item.images, 'webp_resize_v1.path') ?? _.get(item.images, 'original.path');
        if (item.baidu_logo && item.alpha2 === "CN") {
            logo = item.baidu_logo as string;
        }

        return {
            id: simpleCipher.encrypt(item.qid as string),
            name,
            weight: item.stats as Partial<RawMetrics>,
            countryAlpha2: item.alpha2 as string,
            continent: item.continent as string,
            logo,
            score: item.score as number,
            rank: item.rank as number,
        }
    });


    /** 3️⃣ 根据筛选条件过滤评分后的列表 **/
    const filteredEntities = allEntities.filter(entity => {
        if (region === "regions" && countries?.length) {
            if (!countries.includes(entity.countryAlpha2 || "")) return false;
        } else if (region === "continents" && continents?.length) {
            if (!continents.includes(entity.continent || "")) return false;
        }

        if (searchTerm?.length) {
            const lower = searchTerm.toLowerCase();
            if (!entity?.name?.toLowerCase().includes(lower)) return false;
        }

        return true;
    });

    /** 4️⃣ 分页 **/
    const currentList = filteredEntities.slice(offset, offset + limit);
    // console.log(currentList)
    /** 5️⃣ 构建响应 **/
    const queryResult: PaginatedResponse<UniversityRankQueryResult> = {
        list: currentList.map(e => _.omit(e, ["weight"])) as any,
        pagination: {
            totalItems: filteredEntities.length,
            totalPages: Math.ceil(filteredEntities.length / limit),
            page,
            pageSize: limit,
        }
    };

    return queryResult;
}


export const universityRouter = createTRPCRouter({

    getRankListV1: publicProcedure
        .input(UniversityRankQueryInput)
        .query(async ({ ctx, input }) => {
            const { page, limit, weight, language, region, continents, countries, searchTerm, discipline } = input;

            if (!discipline || discipline != "All") {
                return getRankListByDiscipline(input, ctx.db)
            }

            const offset = (page - 1) * limit;

            console.log("language", language)
            console.log("weight", weight)

            /** 1️⃣ 获取所有大学用于评分（不加筛选） **/
            //             const base_sql = sql`
            //     SELECT 
            //       y.title_en_wikipedia as name, 
            //       y.title_zh_wikipedia as name_zh, 
            //       x.qid, 
            //       x.stats, 
            //       z.country_official_name_en as country, 
            //       z.country_code_alpha_2 as alpha2, 
            //       z.region_name as continent, 
            //       i.resources as images,
            //       j.title_zh_baidu,
            //       k.resources -> 'webp_resize_v1' ->> 'path' as baidu_logo
            //     FROM public.v20250601_university_stats_2020 x 
            //     INNER JOIN dev.university_directory y ON x.qid = y.qid
            //     LEFT JOIN dev.university_location z ON x.qid = z.qid
            //     LEFT JOIN dev.university_baidu_baike_information j ON x.qid = j.qid
            //     LEFT JOIN dev.baidu_baike_images k ON j.baidu_id = k.baidu_id
            //     LEFT JOIN (
            //       SELECT DISTINCT ON (qid) qid, resources 
            //       FROM dev.entity_images
            //       ORDER BY qid,
            //         CASE source_flag
            //           WHEN 'wikipedia' THEN 1
            //           WHEN 'wikidata-logo' THEN 2
            //           ELSE 3
            //         END ASC,
            //         CASE image_format
            //             WHEN 'svg' THEN 1      -- 中等优先级
            //             WHEN 'png'           THEN 2 -- PNG 和 JPG/JPEG 中等优先级
            //             WHEN 'jpg'           THEN 2
            //             WHEN 'jpeg'          THEN 2
            //             WHEN 'gif'          THEN 2
            //             ELSE 5                     -- 其他格式最低优先级
            //         END ASC,
            //          -- 第三优先级：根据格式应用不同的排序规则
            //         CASE
            //             -- 规则1: 对于SVG，只关心宽高比是否接近1
            //             WHEN image_format = 'svg' THEN
            //                 ABS(aspect_ratio - 1)

            //             -- 规则2: 对于PNG/JPG，使用加权综合分数
            //             WHEN image_format IN ('png', 'jpg', 'jpeg', 'gif') THEN
            //                 -- 宽高比惩罚 (乘以权重) + 宽度惩罚
            //                 (ABS(aspect_ratio - 1) * 300) + ABS(width - 300)

            //             -- 其他格式不参与此精细排序
            //             ELSE 9999
            //         END ASC,
            //         -- 第四优先级（最终的决胜局）：按创建时间降序
            //         created_at DESC
            //     ) i ON x.qid = i.qid
            //      WHERE y.is_excluded = False
            //   `;
            const base_sql = sql`
    SELECT 
      y.title_en_wikipedia as name, 
      y.title_zh_wikipedia as name_zh, 
      x.qid, 
      x.scores, 
      x.ranks, 
      z.country_official_name_en as country, 
      z.country_code_alpha_2 as alpha2, 
      z.region_name as continent, 
      i.resources as images,
      j.title_zh_baidu,
      k.resources -> 'webp_resize_v1' ->> 'path' as baidu_logo
    FROM dev.university_statistics_and_scores x 
    INNER JOIN dev.university_directory y ON x.qid = y.qid
    LEFT JOIN dev.university_location z ON x.qid = z.qid
    LEFT JOIN dev.university_baidu_baike_information j ON x.qid = j.qid
    LEFT JOIN dev.baidu_baike_images k ON j.baidu_id = k.baidu_id
    LEFT JOIN (
      SELECT DISTINCT ON (qid) qid, resources 
      FROM dev.entity_images
      ORDER BY qid,
        CASE source_flag
          WHEN 'wikipedia' THEN 1
          WHEN 'wikidata-logo' THEN 2
          ELSE 3
        END ASC,
        CASE image_format
            WHEN 'svg' THEN 1      -- 中等优先级
            WHEN 'png'           THEN 2 -- PNG 和 JPG/JPEG 中等优先级
            WHEN 'jpg'           THEN 2
            WHEN 'jpeg'          THEN 2
            WHEN 'gif'          THEN 2
            ELSE 5                     -- 其他格式最低优先级
        END ASC,
         -- 第三优先级：根据格式应用不同的排序规则
        CASE
            -- 规则1: 对于SVG，只关心宽高比是否接近1
            WHEN image_format = 'svg' THEN
                ABS(aspect_ratio - 1)

            -- 规则2: 对于PNG/JPG，使用加权综合分数
            WHEN image_format IN ('png', 'jpg', 'jpeg', 'gif') THEN
                -- 宽高比惩罚 (乘以权重) + 宽度惩罚
                (ABS(aspect_ratio - 1) * 300) + ABS(width - 300)
            
            -- 其他格式不参与此精细排序
            ELSE 9999
        END ASC,
        -- 第四优先级（最终的决胜局）：按创建时间降序
        created_at DESC
    ) i ON x.qid = i.qid
     WHERE y.is_excluded = False AND (x.ranks -> 'global_rank')::numeric <=2000
  `;
            const allUniversities = await ctx.db.execute(base_sql);

            /** 2️⃣ 构建中间数据结构并打分 **/
            const allEntities: InputEntity[] = allUniversities.map(item => {

                let name = item.name as string
                if (language == "zh" && item.title_zh_baidu) {
                    name = item.title_zh_baidu as string
                } else if (language == "zh" && item.name_zh) {
                    name = item.name_zh as string
                }
                let logo: string = _.get(item.images, 'webp_resize_v1.path') ?? _.get(item.images, 'original.path')
                if (item.baidu_logo && item.alpha2 === "CN") {
                    logo = item.baidu_logo as string;
                }
                return {
                    id: simpleCipher.encrypt(item.qid as string),
                    name,
                    weight: (item.scores as any).global_score as Partial<RawMetrics>,
                    countryAlpha2: item.alpha2 as string,
                    continent: item.continent as string,
                    logo,
                }
            });

            console.log(weight)
            const scoredEntities = calculateRanking(allEntities, weight as CategoryWeights); // 打分 + 排名（完整集合）

            /** 3️⃣ 根据筛选条件过滤评分后的列表 **/
            const filteredEntities = scoredEntities.filter(entity => {
                if (region === "regions" && countries?.length) {
                    if (!countries.includes(entity.countryAlpha2 || "")) return false;
                } else if (region === "continents" && continents?.length) {
                    if (!continents.includes(entity.continent || "")) return false;
                }

                if (searchTerm?.length) {
                    const lower = searchTerm.toLowerCase();
                    if (!entity?.name?.toLowerCase().includes(lower)) return false;
                }

                return true;
            });
            /** 4️⃣ 分页 **/
            const currentList = filteredEntities.slice(offset, offset + limit);
            // console.log(currentList)
            /** 5️⃣ 构建响应 **/
            const queryResult: PaginatedResponse<UniversityRankQueryResult> = {
                list: currentList.map(e => _.omit(e, ["weight"])) as any,
                pagination: {
                    totalItems: filteredEntities.length,
                    totalPages: Math.ceil(filteredEntities.length / limit),
                    page,
                    pageSize: limit,
                }
            };

            return queryResult;
        }),

    getRankListV2: publicProcedure
        .input(UniversityRankQueryInput)
        .query(async ({ ctx, input }) => {
            const { page, limit, weight, language, region, continents, countries, searchTerm, discipline } = input;

            if (!discipline || discipline != "All") {
                return getRankListByDiscipline(input, ctx.db)
            }

            const offset = (page - 1) * limit;

            console.log("language", language)
            console.log("weight", weight)

            const base_sql = sql`
    SELECT 
      y.title_en_wikipedia as name, 
      y.title_zh_wikipedia as name_zh, 
      x.qid, 
      x.final_score as final_score, 
      x.final_rank as final_rank, 
      x.reputation_score as reputation_score, 
      x.academic_score as academic_score, 
      x.alumni_score as alumni_score, 
      x.funding_score as funding_score, 
      x.faculty_score as faculty_score, 
      z.country_official_name_en as country, 
      z.country_code_alpha_2 as alpha2, 
      z.region_name as continent, 
      i.resources as images,
      j.title_zh_baidu,
      k.resources -> 'webp_resize_v1' ->> 'path' as baidu_logo
    FROM dev.curated_university_rankings x 
    INNER JOIN dev.university_directory y ON x.qid = y.qid
    LEFT JOIN dev.university_location z ON x.qid = z.qid
    LEFT JOIN dev.university_baidu_baike_information j ON x.qid = j.qid
    LEFT JOIN dev.baidu_baike_images k ON j.baidu_id = k.baidu_id
    LEFT JOIN (
      SELECT DISTINCT ON (qid) qid, resources 
      FROM dev.entity_images
      ORDER BY qid,
        CASE source_flag
          WHEN 'wikipedia' THEN 1
          WHEN 'wikidata-logo' THEN 2
          ELSE 3
        END ASC,
        CASE image_format
            WHEN 'svg' THEN 1      -- 中等优先级
            WHEN 'png'           THEN 2 -- PNG 和 JPG/JPEG 中等优先级
            WHEN 'jpg'           THEN 2
            WHEN 'jpeg'          THEN 2
            WHEN 'gif'          THEN 2
            ELSE 5                     -- 其他格式最低优先级
        END ASC,
         -- 第三优先级：根据格式应用不同的排序规则
        CASE
            -- 规则1: 对于SVG，只关心宽高比是否接近1
            WHEN image_format = 'svg' THEN
                ABS(aspect_ratio - 1)

            -- 规则2: 对于PNG/JPG，使用加权综合分数
            WHEN image_format IN ('png', 'jpg', 'jpeg', 'gif') THEN
                -- 宽高比惩罚 (乘以权重) + 宽度惩罚
                (ABS(aspect_ratio - 1) * 300) + ABS(width - 300)
            
            -- 其他格式不参与此精细排序
            ELSE 9999
        END ASC,
        -- 第四优先级（最终的决胜局）：按创建时间降序
        created_at DESC
    ) i ON x.qid = i.qid
     WHERE y.is_excluded = False AND x.final_rank <=2000
  `;
            const allUniversities = await ctx.db.execute(base_sql);

            /** 2️⃣ 构建中间数据结构并打分 **/
            const allEntities: InputEntity[] = allUniversities.map(item => {

                let name = item.name as string
                if (language == "zh" && item.title_zh_baidu) {
                    name = item.title_zh_baidu as string
                } else if (language == "zh" && item.name_zh) {
                    name = item.name_zh as string
                }
                let logo: string = _.get(item.images, 'webp_resize_v1.path') ?? _.get(item.images, 'original.path')
                if (item.baidu_logo && item.alpha2 === "CN") {
                    logo = item.baidu_logo as string;
                }
                return {
                    id: simpleCipher.encrypt(item.qid as string),
                    name,
                    weight: {
                        reputation_score: item.reputation_score as number,
                        academic_score: item.academic_score as number,
                        alumni_score: item.alumni_score as number,
                        funding_score: item.funding_score as number,
                        faculty_score: item.faculty_score as number,
                    } as Partial<RawMetrics>,
                    countryAlpha2: item.alpha2 as string,
                    continent: item.continent as string,
                    logo,
                }
            });

            console.log(weight)
            const scoredEntities = calculateRanking(allEntities, weight as CategoryWeights); // 打分 + 排名（完整集合）

            /** 3️⃣ 根据筛选条件过滤评分后的列表 **/
            const filteredEntities = scoredEntities.filter(entity => {
                if (region === "regions" && countries?.length) {
                    if (!countries.includes(entity.countryAlpha2 || "")) return false;
                } else if (region === "continents" && continents?.length) {
                    if (!continents.includes(entity.continent || "")) return false;
                }

                if (searchTerm?.length) {
                    const lower = searchTerm.toLowerCase();
                    if (!entity?.name?.toLowerCase().includes(lower)) return false;
                }

                return true;
            });
            /** 4️⃣ 分页 **/
            const currentList = filteredEntities.slice(offset, offset + limit);
            // console.log(currentList)
            /** 5️⃣ 构建响应 **/
            const queryResult: PaginatedResponse<UniversityRankQueryResult> = {
                list: currentList.map(e => _.omit(e, ["weight"])) as any,
                pagination: {
                    totalItems: filteredEntities.length,
                    totalPages: Math.ceil(filteredEntities.length / limit),
                    page,
                    pageSize: limit,
                }
            };

            return queryResult;
        }),



    getUniversityV1: publicProcedure
        .input(z.object({
            id: z.string().default("Harvar University"),
            language: z.string().default("en"),
        }))
        .query(async ({ ctx, input }) => {
            const { id, language } = input;

            const qid = simpleCipher.decrypt(id)
            console.log("qid", qid)

            const university_record = await ctx.db.execute(sql`SELECT  x.title_en_wikipedia as name, 
                    x.qid, 
                    x.title_en_wikipedia as name, 
                    x.title_zh_wikipedia as name_zh, 
                    j.title_zh_baidu as title_zh_baidu,
                    y.inception, 
                    y.description_en as description, 
                    y.infobox_en as infobox,
                    y.social_media as social_media,
                    y.websites as websites,
                    z.lat as lat, 
                    z.lon as lon, 
                    z.country_code_alpha_2 as alpha2,
                    j.infobox_zh as infobox_zh, 
                    j.description_zh as description_zh, 
                    i.resources as logos,
                    sb.users ->> 'official' as bilibili_official,
                    sw.users ->> 'official' as weibo_official,
                    sy.channel ->> 'official' as youtube_official,
                    cs.course_data as course_data,
                    zhg.parsed_data -> 'discipline_stats' as zh_discipline_stats,
                    zhg.parsed_data -> 'province_score' as zh_province_score,
                    usul.parsed_data -> 'nces' as nces,
                    usul.parsed_data -> 'security' as security,
                    bbi.resources -> 'webp_resize_v1' ->> 'path' as baidu_logo,
                    uss.ranks -> 'global_rank' as global_rank
            FROM dev.university_directory x 
            LEFT JOIN dev.university_information y ON x.qid = y.qid
            LEFT JOIN dev.university_location z ON x.qid = z.qid
            LEFT JOIN dev.university_baidu_baike_information j ON x.qid = j.qid
            LEFT JOIN dev.university_bilibili_link sb ON x.qid = sb.qid
            LEFT JOIN dev.university_youtube_link sy ON x.qid = sy.qid
            LEFT JOIN dev.university_weibo_link sw ON x.qid = sw.qid
            LEFT JOIN dev.university_course cs ON x.qid = cs.qid
            LEFT JOIN dev.university_gaokao_cn_school_link zhg ON x.qid = zhg.qid
            LEFT JOIN dev.university_unitid_data_link usul ON x.qid = usul.qid
            LEFT JOIN dev.baidu_baike_images bbi ON j.baidu_id = bbi.baidu_id
            LEFT JOIN dev.university_statistics_and_scores uss ON x.qid = uss.qid
            LEFT JOIN (
                SELECT DISTINCT ON (qid) qid, resources FROM main.entity_images
                    ORDER BY qid,
                CASE source_flag
                    WHEN 'wikipedia' THEN 1
                    WHEN 'wikidata-logo' THEN 2
                    ELSE 3
                    END ASC,
                CASE image_format
                    WHEN 'svg' THEN 1      -- 中等优先级
                    WHEN 'png'           THEN 2 -- PNG 和 JPG/JPEG 中等优先级
                    WHEN 'jpg'           THEN 2
                    WHEN 'jpeg'          THEN 2
                    WHEN 'gif'          THEN 2
                    ELSE 5                     -- 其他格式最低优先级
                END ASC,
                -- 第三优先级：根据格式应用不同的排序规则
                CASE
                    -- 规则1: 对于SVG，只关心宽高比是否接近1
                    WHEN image_format = 'svg' THEN
                        ABS(aspect_ratio - 1)

                    -- 规则2: 对于PNG/JPG，使用加权综合分数
                    WHEN image_format IN ('png', 'jpg', 'jpeg', 'gif') THEN
                        -- 宽高比惩罚 (乘以权重) + 宽度惩罚
                        (ABS(aspect_ratio - 1) * 300) + ABS(width - 300)
                    
                    -- 其他格式不参与此精细排序
                    ELSE 9999
                END ASC,
                -- 第四优先级（最终的决胜局）：按创建时间降序

                created_at DESC
            ) i ON  x.qid = i.qid
            WHERE x.qid = ${qid};`)

            const globalRank = university_record[0]?.global_rank as number

            // 过滤和 替换 infobox key, 这里也许需要很多的代码
            // const infoBox: { key: string; value: string }[] = []
            let infoBox: ProcessedInfoBox = []
            if (language == "en")
                infoBox = processInfoBox((university_record[0]?.infobox || {}) as Record<string, string>)
            else if (language == "zh")
                infoBox = processInfoBox((university_record[0]?.infobox_zh || {}) as Record<string, string>)

            const alumni_records = await ctx.db.execute(sql`
SELECT x.title_en_wikidata as name , y.avatar, x.title_zh_wikipedia, x.shortdesc
FROM dev.university_alumnus x
left join (
    -- 这个子查询为每个 qid 找出唯一且最优的图片 
    SELECT DISTINCT ON (qid)
        qid,
        resources #>> '{webp_resize_v1,path}' AS avatar, -- 提取 webp_resize_v1 的值作为文本
        resources #>> '{avatar_v1,path}' AS avatar_check
    FROM
        dev.entity_images
    WHERE
        resources ? 'webp_resize_v1' -- 关键: 筛选出 resources 字段中包含 'webp_resize_v1' 键的记录
    ORDER BY
        qid, -- 必须与 DISTINCT ON 的列匹配
        -- 按优先级排序
        CASE source_flag
            WHEN 'wikipedia' THEN 1
            WHEN 'wikidata-image' THEN 2
            WHEN 'wikidata' THEN 3
            ELSE 4
        END,
        created_at DESC
) y on x.qid = y.qid
WHERE ${qid}=ANY(x.educated_at) and x.title_en_wikidata is not null and y.avatar_check is not null
order by x.indegree_en_wikipedia DESC NULLS LAST 
limit 20;
  `)
            const famousAlumni: Alumnus[] = []
            alumni_records.forEach(item => {
                let name = item.name as string
                if (language === "zh" && item.title_zh_wikipedia) {
                    name = item.title_zh_wikipedia as string
                }
                famousAlumni.push({
                    name,
                    alt: item.shortdesc as string,
                    avatar: item.avatar as string
                })
            })
            const social_media = university_record[0]?.social_media as Record<string, Array<string>>
            if (university_record[0]?.bilibili_official)
                social_media['bilibili'] = [university_record[0]?.bilibili_official as string]
            if (university_record[0]?.weibo_official)
                social_media['weibo'] = [university_record[0]?.weibo_official as string]
            if (university_record[0]?.youtube_official)
                social_media['youtube'] = [university_record[0]?.youtube_official as string]

            const socialMedia: SocialLink[] = Object.entries(social_media)
                .map(([key, value]) => {
                    switch (key) {
                        case 'facebook':
                            return {
                                platform: 'facebook',
                                url: `https://www.facebook.com/${value}`
                            }
                        case 'x':
                            return {
                                platform: 'x',
                                url: `https://x.com/${value}`
                            }
                        case 'bilibili':
                            return {
                                platform: 'bilibili',
                                url: `https://space.bilibili.com/${value}`
                            }
                        case 'instagram':
                            return {
                                platform: 'instagram',
                                url: `https://www.instagram.com/${value}`
                            }
                        case 'youtube':
                            return {
                                platform: 'youtube',
                                url: `https://www.youtube.com/channel/${value}`
                            }
                        case 'weibo':
                            return {
                                platform: 'weibo',
                                url: `https://weibo.com/u/${value}`
                            }
                        default:
                            return undefined
                    }
                }).filter(Boolean) as SocialLink[]

            const links: { url: string; title: string }[] = []
            let website = ""
            const websites = university_record[0]?.websites as Array<string>
            if (websites && websites.length > 0) {
                website = websites[0] as string
            }
            if (website.length == 0) {
                for (let item of infoBox) {
                    if (item.key == "Website") {
                        website = item.value
                        break
                    }
                }
            }
            if (website.length > 0) {
                links.push({ url: website, title: 'website' })
            }
            console.log(website)
            if (language == "en")
                links.push({ url: `https://en.wikipedia.org/wiki/${university_record[0]?.name}`, title: 'wikipedia' })
            else if (language == "zh" && university_record[0]?.title_zh_baidu)
                links.push({ url: `https://baike.baidu.com/item/${university_record[0]?.title_zh_baidu}`, title: 'baike' })

            let news_record: any[] = []
            if (language == "en") {
                news_record = await ctx.db.execute(sql`
                SELECT title, published_date, publisher ->> 'title' as publisher, url
                FROM dev.university_news
                WHERE ${qid} = ANY(qid_list) AND language=${language}
                AND (publisher ->> 'href') IN (
                    'https://www.reuters.com',
                    'https://apnews.com',
                    'https://www.afp.com',
                    'https://www.bloomberg.com',
                    'https://www.xinhuanet.com',
                    'https://www.dpa.com',
                    'https://english.kyodonews.net',
                    'https://www.nytimes.com',
                    'https://www.wsj.com',
                    'https://www.washingtonpost.com',
                    'https://www.theguardian.com',
                    'https://www.ft.com',
                    'https://www.thetimes.co.uk',
                    'https://www.latimes.com',
                    'https://www.bbc.com',
                    'https://www.economist.com',
                    'https://www.usatoday.com',
                    'https://www.smh.com.au',
                    'https://www.theglobeandmail.com',
                    'https://www.scmp.com',
                    'https://www.straitstimes.com',
                    'https://www.indiatoday.in',
                    'https://www.lemonde.fr',
                    'https://www.spiegel.de',
                    'https://www.afp.com',
                    'https://www.lemonde.fr',
                    'https://www.lesechos.fr',
                    'https://www.cnrs.fr',
                    'https://www.lefigaro.fr',
                    'https://www.liberation.fr',
                    'https://english.elpais.com'
                )
                order by published_date desc
                limit 6`)
            } else {
                news_record = await ctx.db.execute(sql`
                SELECT title, published_date, publisher ->> 'title' as publisher, url
                FROM dev.university_news
                WHERE ${qid} = ANY(qid_list) AND language=${language} 
                AND (publisher ->> 'title') IN (
                    '中国教育在线', 'QQ News', '澎湃新闻', '新浪财经', 'MBAChina', '新华网', 
                    '搜狐网', '新浪新闻_手机新浪网', '科学网—新闻', '西安交通大学新闻网', 
                    '北京大学新闻网', '中国科技网', '人民日报', 'mfa.gov.cn', '山东大学新闻网', 
                    '中国日报网', '人民网国际', '上海交通大学 新闻网', '生物谷', 'guancha.cn', 
                    '奥一网', '华禹教育网', '联合早报', '懂球帝', '华声在线', '对外经济贸易大学新闻网', 
                    '凤凰网', '中国农业大学新闻网', '中青在线', '光明网', '紫牛新闻', '同济大学新闻网', 
                    '人民网', '神州学人', 'chinanews.com.cn', 'Sina Sports', 'China Daily', 'fmprc.gov.cn', 
                    'nju.edu.cn', 'ecnu.edu.cn', 'Sin Chew Daily', '天津大学新闻网', '盖世汽车', '中国新闻网', 
                    '上观新闻', '36Kr', '央视网', '西交利物浦大学', '中国科学院', '纽约时报中文网', 
                    '新京报', '学术桥', '豆瓣', 'tsinghua.edu.cn', '虎嗅', '南开大学新闻', '央广网', 
                    '复旦大学', '厦门大学新闻网'
                )
                order by published_date desc
                limit 6`)
            }

            const news: NewsArticle[] = []
            news_record.forEach(item => {
                news.push({
                    title: item.title as string,
                    date: item.published_date as string,
                    publisher: item.publisher as string,
                    link: item.url as string,
                })
            })

            const images_record = await ctx.db.execute(sql`
            SELECT url
            FROM public.v20250601_university_images_previous
            WHERE ${qid} = ANY(qid_list)
            order by rank desc
            limit 20`)

            const campusPhotos: { src: string; alt: string }[] = []
            images_record.forEach(item => {
                campusPhotos.push({
                    src: item?.url as string, alt: ""
                })
            })

            let description = university_record[0]?.description as string
            if (description) {
                // 按段落分割
                const words_count_line = 450
                const paragraphs = description.split(/\n+/).map(p => p?.trim()).filter(Boolean);
                let result: string[] = [];
                let wordCount = 0;
                for (const para of paragraphs) {
                    const paraWords = para.split(/\s+/);
                    if (wordCount + paraWords.length > words_count_line) break;

                    // 只保留第一部分的内容
                    if (para.startsWith("==")) break
                    if (para.startsWith("*")) break
                    if (para.endsWith(":")) break

                    result.push(para);
                    wordCount += paraWords.length;
                }
                // 如果没有段落或首段就超长，截断首段
                if (result.length === 0 && paragraphs.length > 0) {
                    const firstParaWords = paragraphs?.[0]?.split(/\s+/).slice(0, words_count_line) || [""];
                    result = [firstParaWords.join(' ')];
                }
                description = result.join('\n\n');
                if (wordCount >= words_count_line || (result.length && result.join(' ').split(/\s+/).length >= words_count_line)) {
                    description += "...";
                }
            }
            let univName = university_record[0]?.name as string
            if (language === "zh" && university_record[0]?.title_zh_baidu) {
                univName = university_record[0]?.title_zh_baidu as string
            } else if (language == "zh" && university_record[0]?.name_zh)
                univName = university_record[0]?.name_zh as string
            if (language == "zh" && university_record[0]?.description_zh)
                description = university_record[0]?.description_zh as string

            const onlineCoursesZh: OnlineCourse[] = []
            const onlineCoursesEn: OnlineCourse[] = []
            const course_data = university_record[0]?.course_data as Record<string, any>

            course_data?.course_163?.forEach((item: any) => {
                onlineCoursesZh.push({
                    title: item.title,
                    videoId: "",
                    imageUrl: item.image,
                    source: 'course_163',
                    courseUrl: item.course_url,
                })
            })

            course_data?.course_chinaooc?.map((item: any) => {
                onlineCoursesZh.push({
                    title: item.title,
                    videoId: "",
                    imageUrl: item.image,
                    source: 'course_chinaooc',
                    courseUrl: item.course_url,
                })
            })

            course_data?.course_youtube?.map((item: any) => {
                onlineCoursesEn.push({
                    title: item.title,
                    videoId: "",
                    imageUrl: item.image,
                    source: 'course_chinaooc',
                    courseUrl: item.course_url,
                })
            })

            let onlineCourses: OnlineCourse[] = []
            if (language === "zh") {
                onlineCourses.push(
                    ...onlineCoursesZh, ...onlineCoursesEn
                )
            } else {
                onlineCourses.push(
                    ...onlineCoursesEn, ...onlineCoursesZh,
                )
            }
            onlineCourses = onlineCourses.slice(0, 10)

            // zh_discipline_stats
            const disciplineStatsZh = university_record[0]?.zh_discipline_stats as DisciplineStatsZh | null
            if (disciplineStatsZh?.phd)
                disciplineStatsZh.phd = disciplineStatsZh?.phd.slice(0, 2)
            if (disciplineStatsZh?.master)
                disciplineStatsZh.master = disciplineStatsZh?.master.slice(0, 2)
            if (disciplineStatsZh?.subject)
                disciplineStatsZh.subject = disciplineStatsZh?.subject.slice(0, 2)

            // zh_province_score
            const provinceScoreZh = university_record[0]?.zh_province_score as ProvenceScoreZh[] | null

            // nces & security
            const nces = university_record[0]?.nces as UsNcesUniversityData | null
            const security = university_record[0]?.security as UsNcesSecurityData[] | null
            if (nces && security)
                nces.campus_safety = security
            let logo: string = _.get(university_record[0]?.logos, 'webp_resize_v1.path') ?? _.get(university_record[0]?.logos, 'original.path')
            if (university_record[0]?.baidu_logo && university_record[0]?.alpha2 === "CN") {
                logo = university_record[0]?.baidu_logo as string;
            }
            console.log("logo", logo)
            const result: UniversityDetailsResult = {
                id: simpleCipher.encrypt(qid),
                name: univName,
                inception: university_record[0]?.inception as number,
                logo,
                globalRank,
                location: {
                    lat: university_record[0]?.lat as number,
                    lon: university_record[0]?.lon as number,
                    alpha2: university_record[0]?.alpha2 as string,
                },
                links,
                description,
                infoBox,
                campusPhotos,
                famousAlumni,
                news,
                socials: socialMedia,
                onlineCourses,
                disciplineStatsZh,
                provinceScoreZh,
                nces,
            }
            return result

        }),

    getUniversityCompareV1: publicProcedure
        .input(z.object({
            ids: z.array(z.string()).default([]),
            language: z.string().default("zh"),
        }))
        .query(async ({ ctx, input }) => {

            const { ids, language } = input;
            const qids = ids.map((id) => simpleCipher.decrypt(id))


            const base_sql = sql`
    SELECT 
      y.title_en_wikipedia as name, 
      y.title_zh_wikipedia as name_zh, 
      x.qid, 
      x.scores, 
      x.ranks, 
      z.country_official_name_en as country, 
      z.country_code_alpha_2 as alpha2, 
      z.region_name as continent, 
      i.resources as images,
      j.title_zh_baidu,
      info.inception,
      k.resources -> 'webp_resize_v1' ->> 'path' as baidu_logo
    FROM dev.university_statistics_and_scores x 
    INNER JOIN dev.university_directory y ON x.qid = y.qid
    LEFT JOIN dev.university_location z ON x.qid = z.qid
    LEFT JOIN dev.university_baidu_baike_information j ON x.qid = j.qid
    LEFT JOIN dev.baidu_baike_images k ON j.baidu_id = k.baidu_id
    LEFT JOIN dev.university_information info ON x.qid = info.qid
    LEFT JOIN (
      SELECT DISTINCT ON (qid) qid, resources 
      FROM dev.entity_images
      ORDER BY qid,
        CASE source_flag
          WHEN 'wikipedia' THEN 1
          WHEN 'wikidata-logo' THEN 2
          ELSE 3
        END ASC,
        CASE image_format
            WHEN 'svg' THEN 1      -- 中等优先级
            WHEN 'png'           THEN 2 -- PNG 和 JPG/JPEG 中等优先级
            WHEN 'jpg'           THEN 2
            WHEN 'jpeg'          THEN 2
            WHEN 'gif'          THEN 2
            ELSE 5                     -- 其他格式最低优先级
        END ASC,
         -- 第三优先级：根据格式应用不同的排序规则
        CASE
            -- 规则1: 对于SVG，只关心宽高比是否接近1
            WHEN image_format = 'svg' THEN
                ABS(aspect_ratio - 1)

            -- 规则2: 对于PNG/JPG，使用加权综合分数
            WHEN image_format IN ('png', 'jpg', 'jpeg', 'gif') THEN
                -- 宽高比惩罚 (乘以权重) + 宽度惩罚
                (ABS(aspect_ratio - 1) * 300) + ABS(width - 300)
            
            -- 其他格式不参与此精细排序
            ELSE 9999
        END ASC,
        -- 第四优先级（最终的决胜局）：按创建时间降序
        created_at DESC
    ) i ON x.qid = i.qid
     WHERE x.qid in ${qids}
  `;
            const allUniversities = await ctx.db.execute(base_sql);

            /** 2️⃣ 构建中间数据结构并打分 **/
            const allEntities: CompareUniversityEntity[] = allUniversities.map(item => {

                let name = item.name as string
                if (language == "zh" && item.title_zh_baidu) {
                    name = item.title_zh_baidu as string
                } else if (language == "zh" && item.name_zh) {
                    name = item.name_zh as string
                }
                let logo: string = _.get(item.images, 'webp_resize_v1.path') ?? _.get(item.images, 'original.path')
                if (item.baidu_logo && item.alpha2 === "CN") {
                    logo = item.baidu_logo as string;
                }
                // (item.scores as any).global_score as Partial<RawMetrics>
                const metrics = (item.scores as any).global_score as RawMetrics;

                (Object.keys(metrics) as (keyof RawMetrics)[]).forEach(key => {
                    // 这里以"乘以100并取整"为例进行数据处理
                    metrics[key] = Math.round(metrics[key] * 100);

                });

                return {
                    id: simpleCipher.encrypt(item.qid as string),
                    name,
                    countryAlpha2: item.alpha2 as string,
                    continent: item.continent as string,
                    inception: item.inception as number,
                    rank: (item.ranks as any).global_rank as number,
                    logo,
                    ...metrics,
                }
            });

            return allEntities
        }),
});


