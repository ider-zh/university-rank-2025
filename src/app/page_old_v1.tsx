import { api } from "~/trpc/server";
import { Suspense } from "react";
import Link from "next/link";


import { universityRouter } from "~/server/api/routers/university";


import type { inferRouterOutputs } from '@trpc/server';
type GetRankListOutput = inferRouterOutputs<typeof universityRouter>['getRankList'];

const UniversityCard = ({ university }: { university: GetRankListOutput[number] }) => (

    <div className={`bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow relative ${
      university.global_rank === 1 ? 'border-2 border-amber-300' : 
      university.global_rank === 2 ? 'border-2 border-orange-200' :
      university.global_rank === 3 ? 'border-2 border-rose-200' : ''
    }`}>
      {/* 分数显示在右上角 */}
      <div className="absolute top-4 right-4">
        <span className={`text-2xl font-bold text-white px-3 py-1 rounded-lg ${
          university.global_rank === 1 ? 'bg-gradient-to-r from-amber-500 to-amber-600' :
          university.global_rank === 2 ? 'bg-gradient-to-r from-orange-500 to-orange-600' :
          university.global_rank === 3 ? 'bg-gradient-to-r from-rose-500 to-rose-600' :
          'bg-gradient-to-r from-blue-500 to-purple-600'
        }`}>
          {university.global_score?.toFixed(1) || '--'}
        </span>
      </div>
      
      <Link href={`/university?title=${encodeURIComponent(university.title||"")}`} className="group">
        <div className="flex items-baseline gap-2 mb-2">
          <span className={`text-3xl font-bold ${
            university.global_rank === 1 ? 'text-amber-600 bg-amber-50' :
            university.global_rank === 2 ? 'text-orange-500 bg-orange-50' :
            university.global_rank === 3 ? 'text-rose-500 bg-rose-50' :
            'text-primary bg-primary/6'
          } px-3 py-1 rounded-lg`}>
            #{university.global_rank}
          </span>
          <h2 className={`text-xl font-bold ${
            university.global_rank === 1 ? 'group-hover:text-amber-600' :
            university.global_rank === 2 ? 'group-hover:text-orange-500' :
            university.global_rank === 3 ? 'group-hover:text-rose-500' :
            'group-hover:text-primary'
          } text-gray-800 transition-colors`}>
            {university.title || '未知大学'}
          </h2>
        </div>
      </Link>
        <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
            <div>
                <p className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                    <svg className="h-1.5 w-1.5 fill-green-500" viewBox="0 0 6 6" aria-hidden="true">
                        <circle cx={3} cy={3} r={3} />
                    </svg>
                    {university.country_name || '--'}
                </p>
            </div>

        </div>
    </div>
);

const RankList = async ({ page = 1, limit = 1 }: { page: number, limit: number }) => {

    const universities = await api.university.getRankList({ page, limit });

    return (
        <div className="space-y-4">
            {universities.map((university) => (

            
            <UniversityCard key={university.global_rank} university={university} />
      
            ))}
        </div>
    );
};

const RankPage = async ({ searchParams }: {
    searchParams: {
        page?: string;
        limit?: string;
    };
}) => {
    const resolvedSearchParams = await searchParams
    const page = resolvedSearchParams.page ? parseInt(resolvedSearchParams.page) : 1;
    const limit = resolvedSearchParams.limit ? parseInt(resolvedSearchParams.limit) : 10;
    return (
        <div className="max-w-4xl mx-auto py-8 px-4">
            <h1 className="text-3xl font-bold text-gray-900 mb-8">2025世界大学排名</h1>

            <Suspense fallback={<div className="text-center py-8">加载中...</div>}>
                <RankList page={page} limit={limit} />
            </Suspense>

            <div className="flex justify-center mt-8 space-x-2">
                <Link
                    href={`/?page=${Math.max(1, page - 1)}`}
                    className={`px-4 py-2 rounded ${page <= 1 ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-blue-500 text-white hover:bg-blue-600'}`}
                >
                    上一页
                </Link>
                <Link
                    href={`/?page=${page + 1}`}
                    className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                >
                    下一页
                </Link>
            </div>
        </div>
    );
};

export default RankPage;