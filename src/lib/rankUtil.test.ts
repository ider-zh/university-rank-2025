
import { describe, it, expect } from 'vitest';
// 假设您的文件名为 ranking.ts
import { calculateRanking, } from './rankUtils';
import type { InputEntity, CategoryWeights } from './rankUtils';

// describe('calculateRanking (In-Place Refactor)', () => {
//     // 准备模拟数据，符合新的嵌套 'weight' 结构
//     const mockEntities: InputEntity[] = [
//         {
//             id: 'uni-a',
//             name: 'University A',
//             weight: { shengyu: 100, xueshu: 100, endowment: 100, xyyxl: 100, xyByStudent: 100, xueshuByStudent: 100, shengyuByStudent: 100, teacher: 100, teacherByStudent: 100, endowmentByStudent: 100 },
//         },
//         {
//             id: 'uni-b',
//             name: 'University B',
//             weight: { shengyu: 80, xueshu: 90, endowment: 70, xyyxl: 50, xyByStudent: 50, xueshuByStudent: 90, shengyuByStudent: 80, teacher: 60, teacherByStudent: 60, endowmentByStudent: 70 },
//         },
//         {
//             id: 'uni-c',
//             name: 'University C',
//             weight: { shengyu: 80, xueshu: 90, endowment: 70, xyyxl: 50, xyByStudent: 50, xueshuByStudent: 90, shengyuByStudent: 80, teacher: 60, teacherByStudent: 60, endowmentByStudent: 70 },
//         },
//     ];

//     const mockCategoryWeights: CategoryWeights = {
//         reputation: 0.15,
//         academic: 0.70,
//         endowment: 0.05,
//         faculty: 0.05,
//         alumni: 0.05,
//     };

//     it('should modify the original array in-place', () => {
//         const result = calculateRanking(mockEntities, mockCategoryWeights);
//         // 关键断言：确认返回的是同一个数组实例
//         expect(result).toBe(mockEntities);
//     });

//     it('should add score and rank properties to each object', () => {
//         // 为了避免测试间互相影响，使用数据的深拷贝
//         const entitiesForTest = JSON.parse(JSON.stringify(mockEntities));
//         calculateRanking(entitiesForTest, mockCategoryWeights);

//         const uniA = entitiesForTest.find((e: { id: string; }) => e.id === 'uni-a');
//         const uniB = entitiesForTest.find((e: { id: string; }) => e.id === 'uni-b');

//         // 验证对象上是否已添加属性
//         expect(uniA).toHaveProperty('score');
//         expect(uniA).toHaveProperty('rank');
//         // 验证排名是否正确
//         expect(uniA?.rank).toBe(1);
//         expect(uniB?.rank).toBe(2);
//     });

//     it('should handle ties in rank correctly', () => {
//         const entitiesForTest = JSON.parse(JSON.stringify(mockEntities));
//         calculateRanking(entitiesForTest, mockCategoryWeights);

//         const uniB = entitiesForTest.find((e: { id: string; }) => e.id === 'uni-b');
//         const uniC = entitiesForTest.find((e: { id: string; }) => e.id === 'uni-c');

//         // B 和 C 的原始数据相同，因此分数和排名应相同
//         expect(uniB?.score).toEqual(uniC?.score);
//         expect(uniB?.rank).toBe(uniC?.rank);
//         expect(uniB?.rank).toBe(2);
//     });
// });