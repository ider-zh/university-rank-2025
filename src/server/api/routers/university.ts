import {
    createTRPCRouter,
    publicProcedure,
} from "~/server/api/trpc";
import { z } from "zod";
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
    NewsArticle
} from '~/types/university';
import { UniversityRankQueryInput, type SocialLink } from '~/types/university';

export const universityRouter = createTRPCRouter({
    // getRankList: publicProcedure
    //     .input(z.object({
    //         page: z.number().min(1).default(1), // 页码，默认为 1
    //         limit: z.number().min(10).max(20).default(10), // 每页数量，默认为 10，最大 100
    //     }))
    //     .query(async ({ ctx, input }) => {
    //         const { page, limit } = input;
    //         const offset = (page - 1) * limit;

    //         const universities = await ctx.db
    //             .select({
    //                 // qid: universitiesScores.qid,
    //                 title: universitiesScores.title,
    //                 global_score: universitiesScores.global_score,
    //                 global_rank: universitiesScores.global_rank,
    //                 region_name: universityRegions.regionName,
    //                 country_name: universityRegions.countryOfficialNameEn,
    //             })
    //             .from(universitiesScores)
    //             .leftJoin(universityRegions, eq(universitiesScores.qid, universityRegions.qid))
    //             .orderBy(asc(universitiesScores.global_rank))
    //             .limit(limit)
    //             .offset(offset);

    //         return universities ?? null;
    //     }),

    getRankListV1: publicProcedure
        .input(UniversityRankQueryInput)
        // .query(async ({ ctx, input }) => {
        //     const { page, limit, weight, language, region, continents, countries, searchTerm } = input;
        //     const offset = (page - 1) * limit;

        //     const conditions = [];
        //     if (region == "regions")
        //         conditions.push(sql`z.country_code_alpha_2 IN (${countries})`)
        //     else if (region == "continents")
        //         conditions.push(sql`z.region_name IN (${continents})`)

        //     if (searchTerm && searchTerm.length > 0)
        //         conditions.push(sql`y.title_en_wikipedia ILIKE ${'%' + searchTerm + '%'}`);


        //     const whereClause = conditions.length > 0
        //         ? sql`WHERE ${sql.join(conditions, sql` AND `)}`
        //         : sql``;
        //     const query_sql = sql`
        //     SELECT  y.title_en_wikipedia as name, 
        //             x.qid, 
        //             x.stats, 
        //             z.country_official_name_en as country, 
        //             z.country_code_alpha_2 as alpha2, 
        //             i.resources as images
        //     FROM public.v20250601_university_stats_2020 x 
        //     INNER JOIN public.v20250601_university_core_index y ON x.qid = y.qid
        //     LEFT JOIN public.v20250601_university_region z ON x.qid = z.qid
        //     LEFT JOIN (
        //             SELECT DISTINCT ON (qid) qid, resources FROM public.v20250601_entity_images
        //             ORDER BY qid,
        //             CASE source_flag
        //             WHEN 'wikipedia' THEN 1
        //             WHEN 'wikidata-logo' THEN 2
        //             ELSE 3
        //             END ASC,
        //             created_at DESC
        //     ) i ON  x.qid = i.qid
        //     ${whereClause}
        //         `
        //     // get all score
        //     const result = await ctx.db.execute(query_sql);

        //     const new_result: InputEntity[] = []
        //     result.forEach(item => {
        //         const entity: InputEntity = {
        //             id: simpleCipher.encrypt(item.qid as string),
        //             name: item.name as string,
        //             weight: item.stats as Partial<RawMetrics>,
        //             countryAlpha2: item.alpha2 as string,
        //             logo: _.get(item.images, 'webp_resize_v1.path') ?? _.get(item.images, 'original.path') // 18
        //         }
        //         new_result.push(entity)
        //     })
        //     const score_result = calculateRanking(new_result, weight as CategoryWeights)

        //     const currentList = score_result.slice(offset, offset + limit)

        //     const queryResult: PaginatedResponse<UniversityRankQueryResult> = {
        //         list: currentList.map(data => _.omit(data, ["weight"])) as UniversityRankQueryResult[],
        //         pagination: {
        //             totalItems: score_result.length,
        //             totalPages: Math.ceil(score_result.length / limit),
        //             page: page,
        //             pageSize: limit,
        //         }
        //     }

        //     return queryResult
        // }),

        .query(async ({ ctx, input }) => {
            const { page, limit, weight, language, region, continents, countries, searchTerm } = input;
            const offset = (page - 1) * limit;

            console.log("language", language)

            /** 1️⃣ 获取所有大学用于评分（不加筛选） **/
            const base_sql = sql`
    SELECT 
      y.title_en_wikipedia as name, 
      y.title_zh_wikipedia as name_zh, 
      x.qid, 
      x.stats, 
      z.country_official_name_en as country, 
      z.country_code_alpha_2 as alpha2, 
      z.region_name as continent, 
      i.resources as images
    FROM public.v20250601_university_stats_2020 x 
    INNER JOIN main.university_directory y ON x.qid = y.qid
    LEFT JOIN main.university_location z ON x.qid = z.qid
    LEFT JOIN (
      SELECT DISTINCT ON (qid) qid, resources 
      FROM main.entity_images
      ORDER BY qid,
        CASE source_flag
          WHEN 'wikipedia' THEN 1
          WHEN 'wikidata-logo' THEN 2
          ELSE 3
        END ASC,
        CASE format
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
            WHEN format = 'svg' THEN
                ABS(aspect_ratio - 1)

            -- 规则2: 对于PNG/JPG，使用加权综合分数
            WHEN format IN ('png', 'jpg', 'jpeg', 'gif') THEN
                -- 宽高比惩罚 (乘以权重) + 宽度惩罚
                (ABS(aspect_ratio - 1) * 300) + ABS(width - 300)
            
            -- 其他格式不参与此精细排序
            ELSE 9999
        END ASC,
        -- 第四优先级（最终的决胜局）：按创建时间降序
        created_at DESC
    ) i ON x.qid = i.qid
  `;
            const allUniversities = await ctx.db.execute(base_sql);

            /** 2️⃣ 构建中间数据结构并打分 **/
            const allEntities: InputEntity[] = allUniversities.map(item => {

                let name = item.name as string
                if (language == "zh" && item.name_zh) {
                    name = item.name_zh as string

                }
                return {
                    id: simpleCipher.encrypt(item.qid as string),
                    name,
                    weight: item.stats as Partial<RawMetrics>,
                    countryAlpha2: item.alpha2 as string,
                    continent: item.continent as string,
                    logo: _.get(item.images, 'webp_resize_v1.path') ?? _.get(item.images, 'original.path'),
                }
            });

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

    getUniversity: publicProcedure
        .input(z.object({
            title: z.string().default("Harvar University"), // 页码，默认为 1
        }))
        .query(async ({ ctx, input }) => {
            const { title } = input;

            const university = await ctx.db
                .select({
                    // qid: universitiesScores.qid,
                    title: universitiesScores.title,
                    description: universityCore.description,
                    infobox: universityCore.infobox,
                    inception: universityCore.inception,
                    endowment_usd: universityCore.endowment_usd,
                    staff_count: universityCore.staff_count,
                    students_count: universityCore.students_count,
                    lat: universityCore.lat,
                    lon: universityCore.lon,
                    global_score: universitiesScores.global_score,
                    global_rank: universitiesScores.global_rank,
                    region_name: universityRegions.regionName,
                    country: universityRegions.countryOfficialNameEn,
                })
                .from(universitiesScores)
                .leftJoin(universityRegions, eq(universitiesScores.qid, universityRegions.qid))
                .leftJoin(universityCore, eq(universitiesScores.qid, universityCore.qid))
                .where(eq(universitiesScores.title, title))
                .limit(1);

            return {
                ...university[0],
                logo: "/asset/img/Harvard_University_coat_of_arms.svg",
                city: "",
                type: "",
                alumni: [
                    { name: "钱学森", avatar: "/qian-xuesen.jpg", bio: "中国航天之父" },
                    { name: "杨振宁", avatar: "/yang-zhenning.jpg", bio: "诺贝尔物理学奖获得者" }
                ],
                photos: [
                    { src: "/campus-1.jpg", alt: "清华园" },
                    { src: "/campus-2.jpg", alt: "图书馆" }
                ],
                news: [
                    { title: "清华大学发布2023年度科研成果", date: "2023-12-15", source: "清华大学新闻网" }
                ],
                rankings: [
                    { name: "QS", rank: 25, source: "QS World University Rankings 2024", updated: "2023-06-01" },
                    { name: "THE", rank: 16, source: "Times Higher Education 2024", updated: "2023-09-01" }
                ],
            };
        }),


    getUniversityV1: publicProcedure
        .input(z.object({
            name: z.string().default("Harvar University"),
            language: z.string().default("en"),
        }))
        .query(async ({ ctx, input }) => {
            const { name, language } = input;

            const qid_record = await ctx.db.execute(sql`SELECT qid FROM main.university_directory 
                WHERE title_en_wikipedia ILIKE ${name} OR title_zh_wikipedia ILIKE ${name} LIMIT 1`)
            if (qid_record.length === 0) {
                return
            }
            const qid = qid_record[0]?.qid as string;

            const university_record = await ctx.db.execute(sql`SELECT  x.title_en_wikipedia as name, 
                    x.qid, 
                    x.title_en_wikipedia as name, 
                    x.title_zh_wikipedia as name_zh, 
                    x.identifiers ->> 'baidu_cn_name' as baidu_cn_name,
                    y.inception, 
                    y.description_en as description, 
                    y.infobox_en as infobox,
                    y.social_media as social_media,
                    y.futures -> 'websites' as websites,
                    z.lat as lat, 
                    z.lon as lon, 
                    j.infobox_zh as infobox_zh, 
                    j.description_zh as description_zh, 
                    i.resources as logos
            FROM main.university_directory x 
            LEFT JOIN prod.university_baidu_baike j ON x.qid = j.qid
            LEFT JOIN main.university_information y ON x.qid = y.qid
            LEFT JOIN main.university_location z ON x.qid = z.qid
            LEFT JOIN (
                SELECT DISTINCT ON (qid) qid, resources FROM main.entity_images
                    ORDER BY qid,
                CASE source_flag
                    WHEN 'wikipedia' THEN 1
                    WHEN 'wikidata-logo' THEN 2
                    ELSE 3
                    END ASC,
                CASE format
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
                    WHEN format = 'svg' THEN
                        ABS(aspect_ratio - 1)

                    -- 规则2: 对于PNG/JPG，使用加权综合分数
                    WHEN format IN ('png', 'jpg', 'jpeg', 'gif') THEN
                        -- 宽高比惩罚 (乘以权重) + 宽度惩罚
                        (ABS(aspect_ratio - 1) * 300) + ABS(width - 300)
                    
                    -- 其他格式不参与此精细排序
                    ELSE 9999
                END ASC,
                -- 第四优先级（最终的决胜局）：按创建时间降序

                created_at DESC
            ) i ON  x.qid = i.qid
            WHERE x.qid = ${qid};`)

            // 过滤和 替换 infobox key, 这里也许需要很多的代码
            // const infoBox: { key: string; value: string }[] = []
            let infoBox: ProcessedInfoBox = []
            if (language == "en")
                infoBox = processInfoBox((university_record[0]?.infobox || {}) as Record<string, string>)
            else if (language == "zh")
                infoBox = processInfoBox((university_record[0]?.infobox_zh || {}) as Record<string, string>)


            const alumni_records = await ctx.db.execute(sql`
SELECT x.title_en_wikidata as name , y.avatar
FROM main.university_alumnus x
left join (
    -- 这个子查询为每个 qid 找出唯一且最优的图片
    SELECT DISTINCT ON (qid)
        qid,
        resources #>> '{webp_resize_v1,path}' AS avatar, -- 提取 webp_resize_v1 的值作为文本
        resources #>> '{avatar_v1,path}' AS avatar_check
    FROM
        main.entity_images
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
order by x.wikipedia_in_degree DESC NULLS LAST 
limit 20;
  `)
            const famousAlumni: Alumnus[] = []
            alumni_records.forEach(item => {
                famousAlumni.push({
                    name: item.name as string,
                    avatar: item.avatar as string
                })
            })

            const socialMedia: SocialLink[] = Object.entries(university_record[0]?.social_media as Record<string, Array<string>>)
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
            else if (language == "zh" && university_record[0]?.baidu_cn_name)
                links.push({ url: `https://baike.baidu.com/item/${university_record[0]?.baidu_cn_name}`, title: 'baike' })

            const news_record = await ctx.db.execute(sql`
            SELECT title, published_date, publisher ->> 'title' as publisher, url
            FROM main.university_news
            WHERE ${qid} = ANY(qid_list)
            order by published_date desc
            limit 6`)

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
            let univName = university_record[0]?.name as string
            if (language == "zh" && university_record[0]?.name_zh)
                univName = university_record[0]?.name_zh as string
            if (language == "zh" && university_record[0]?.description_zh)
                description = university_record[0]?.description_zh as string


            const result: UniversityDetailsResult = {
                id: simpleCipher.encrypt(qid),
                name: univName,
                inception: university_record[0]?.inception as number,
                logo: _.get(university_record[0]?.logos, 'webp_resize_v1.path') ?? _.get(university_record[0]?.logos, 'original.path'),
                globalRank: 1,
                location: {
                    lat: university_record[0]?.lat as number,
                    lon: university_record[0]?.lon as number,
                },
                links,
                description,
                infoBox,
                campusPhotos,
                famousAlumni,
                news,
                socials: socialMedia,
                onlineCourses: [
                    {
                        title: "a",
                        videoId: "a",
                        source: 'youtube'
                    }
                ],
            }
            return result

        }),
});


