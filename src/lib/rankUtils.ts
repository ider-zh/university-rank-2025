import type {
    UniversityRankQueryResult,
} from '~/types/university';

/**
 * 定义了原始指标的结构，嵌套在 'weight' 属性中。
 */
// export interface RawMetrics {
//     shengyu: number;
//     shengyuByStudent: number;
//     xueshu: number;
//     xueshuByStudent: number;
//     endowment: number;
//     endowmentByStudent: number;
//     teacher: number;
//     teacherByStudent: number;
//     xyyxl: number;
//     xyByStudent: number;
// }

export interface RawMetrics {
    // final_score: number;
    alumni_score: number;
    faculty_score: number;
    funding_score: number;
    academic_score: number;
    reputation_score: number;
}


/**
 * 描述输入的实体对象结构。
 * 'weight' 属性包含所有原始数值。
 * 'score' 和 'rank' 是函数将要添加的属性。
 */

export type InputEntity = {
    id: string
    weight: Partial<RawMetrics>; // 使用 Partial 表示 weight 对象中的指标可能不全
    score?: number; // 函数将计算并添加此字段
    rank?: number;  // 函数将计算并添加此字段
    incetion?: number;  // 函数将计算并添加此字段
} & Partial<UniversityRankQueryResult>

/**
 * 定义五大类别权重结构。
 */
export interface CategoryWeights {
    reputation: number;
    academic: number;
    funding: number;
    faculty: number;
    alumni: number;
}

// --- 核心配置 ---

type MetricConfig = {
    key: keyof RawMetrics;
    scoreType: 0 | 1 | 2 | 3;
    category: keyof CategoryWeights;
    subWeight: number;
};

/**
 * 核心指标处理配置 (Master Configuration)
 * 审查权重和计分逻辑的核心。
 */
// const METRIC_CONFIG: readonly MetricConfig[] = [
//     { key: 'shengyu', scoreType: 0, category: 'reputation', subWeight: 0.8 },
//     { key: 'shengyuByStudent', scoreType: 0, category: 'reputation', subWeight: 0.2 },
//     { key: 'xueshu', scoreType: 3, category: 'academic', subWeight: 0.8 },
//     { key: 'xueshuByStudent', scoreType: 1, category: 'academic', subWeight: 0.2 },
//     { key: 'endowment', scoreType: 0, category: 'endowment', subWeight: 0.2 },
//     { key: 'endowmentByStudent', scoreType: 0, category: 'endowment', subWeight: 0.8 },
//     { key: 'teacher', scoreType: 0, category: 'faculty', subWeight: 0.2 },
//     { key: 'teacherByStudent', scoreType: 2, category: 'faculty', subWeight: 0.8 },
//     { key: 'xyyxl', scoreType: 3, category: 'alumni', subWeight: 0.8 },
//     { key: 'xyByStudent', scoreType: 1, category: 'alumni', subWeight: 0.2 },
// ];
const METRIC_CONFIG: readonly MetricConfig[] = [
    { key: 'reputation_score', scoreType: 3, category: 'reputation', subWeight: 1 },
    { key: 'alumni_score', scoreType: 3, category: 'alumni', subWeight: 1 },
    { key: 'faculty_score', scoreType: 3, category: 'faculty', subWeight: 1 },
    { key: 'funding_score', scoreType: 3, category: 'funding', subWeight: 1 },
    { key: 'academic_score', scoreType: 3, category: 'academic', subWeight: 1 },
];


/**
 * 🧮 根据实体列表和类别权重，高效地计算排名和分数，并直接修改原数组。
 *
 * @param entities - 包含实体的数组。此数组将被直接修改以添加 'score' 和 'rank'。
 * @param categoryWeights - 定义了五大类别权重的对象。
 * @returns 返回修改后的原始数组引用。
 */
export function calculateRanking(
    entities: InputEntity[],
    categoryWeights: CategoryWeights
): InputEntity[] {
    if (!entities || entities.length === 0) {
        return entities;
    }

    // --- 步骤 1: 标准化所有指标的分数 (与原版相同) ---
    const normalizedScoreMaps = new Map<MetricConfig['key'], Map<string, number>>();

    for (const config of METRIC_CONFIG) {
        const rawValueMap = new Map<string, number>();
        for (const entity of entities) {
            // 安全地从 entity.weight 中获取值，如果不存在则默认为 0
            const rawValue = entity.weight?.[config.key] ?? 0;
            rawValueMap.set(entity.id, rawValue);
        }

        const normalizedMap = getScore(rawValueMap, config.scoreType);
        if (normalizedMap) {
            normalizedScoreMaps.set(config.key, normalizedMap);
        }
    }

    // console.log(config)
    // --- 步骤 2: 计算每个实体的原始加权总分 ---
    let maxScore = 0;
    entities.forEach(entity => {
        let totalScore = 0;
        for (const config of METRIC_CONFIG) {
            const normalizedScores = normalizedScoreMaps.get(config.key);
            const normalizedScore = normalizedScores?.get(entity.id) || 0;

            const finalWeight = categoryWeights[config.category] * config.subWeight;
            totalScore += normalizedScore * finalWeight;
        }
        // 直接在原对象上添加 score 属性，此时为原始总分
        entity.score = totalScore * 100;

        // 实时追踪最高分
        if (entity.score > maxScore) {
            maxScore = entity.score;
        }
    });
    // console.log(entities)

    // --- 步骤 3: 正则化分数，将最高分映射到 100 ---
    // 如果最高分为 0 (例如所有输入都为0)，则所有分数都为0，避免除以0的错误。
    // const scaleFactor = maxScore > 0 ? 100 / maxScore : 0;

    entities.forEach(entity => {
        // 应用正则化，并确保分数不意外地超过100 (由于浮点数精度问题)
        if (entity.score) {
            const norm = entity.score / maxScore;
            entity.score = Math.log1p(norm * 100) / Math.log1p(100) * 100;
            // entity.score = Math.min(entity.score * scaleFactor, 100);
        }
    });

    // --- 步骤 4: 对原数组进行排序 ---
    entities.sort((a, b) => (b.score ?? 0) - (a.score ?? 0));

    // --- 步骤 5: 分配排名并添加到对象中 ---
    let lastScore = -1;
    let lastRank = 0;
    entities.forEach((entity, index) => {
        // 使用 toFixed 来处理浮点数精度可能带来的微小差异
        const currentScore = parseFloat((entity.score ?? -1).toFixed(4));
        const previousScore = parseFloat(lastScore.toFixed(4));

        if (currentScore !== previousScore) {
            lastRank = index + 1;
        }
        lastScore = entity.score ?? -1;
        // 直接在原对象上添加 rank 属性
        entity.rank = lastRank;
    });

    // 返回修改后的原始数组引用
    return entities;
}


/**
 * 根据指定的类型计算分值。(此函数为您之前提供，此处为完整性而包含)
 *
 * @param map 包含键值对的 Map 对象，其中键是字符串，值是数字。
 * @param type 计算分值的类型
 * @returns 返回一个新的 Map，包含计算后的分值；如果发生错误则返回 null。
 */
function getScore(
    map: Map<string, number>,
    type: number
): Map<string, number> | null {
    try {
        const result = new Map<string, number>();
        if (map.size === 0) {
            return result;
        }
        const values = Array.from(map.values());
        switch (type) {
            case 0: {
                let max = Math.max(...values);
                if (max === 1.0) max = 2.0;
                if (max <= 0) {
                    map.forEach((_, key) => result.set(key, 0));
                    return result;
                }
                const logMax = Math.log10(max);
                for (const [key, value] of map.entries()) {
                    const score = (Math.log10(value + 1) * 100) / logMax;
                    result.set(key, isNaN(score) ? 0 : score);
                }
                break;
            }
            case 1: {
                const transformedValues = values.map((v) => Math.pow(v, 1 / 8));
                const max = Math.max(...transformedValues);
                if (max === 0) {
                    map.forEach((_, key) => result.set(key, 0));
                    return result;
                }
                for (const [key, value] of map.entries()) {
                    const score = (Math.pow(value, 1 / 8) * 100) / max;
                    result.set(key, score);
                }
                break;
            }
            case 2: {
                const max = Math.max(...values);
                if (max === 0) {
                    map.forEach((_, key) => result.set(key, 0));
                    return result;
                }
                for (const [key, value] of map.entries()) {
                    const score = (value * 100) / max;
                    result.set(key, score);
                }
                break;
            }
            case 3: {
                return new Map(map);
            }
            default:
                return new Map(map);
        }
        return result;
    } catch (error) {
        console.error("在 getScore 方法中发生错误:", error);
        return null;
    }
}