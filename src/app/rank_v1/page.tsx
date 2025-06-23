import { api } from "~/trpc/server";
import { Suspense } from "react";
import Link from "next/link";

import { universitiesScores } from "~/server/db/schema";
import { type InferSelectModel } from "drizzle-orm";

type UniversityModel = InferSelectModel<typeof universitiesScores>;

const UniversityCard = ({ university }: { university: UniversityModel }) => (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
        <h2 className="text-xl font-bold text-gray-800 mb-2">{university.title || '未知大学'}</h2>
        <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
            <div>
                <p className="font-medium">global score</p>
                <p>{university.global_score || '--'}</p>
            </div>
            <div>
                <p className="font-medium">global rank</p>
                <p>{university.global_rank}</p>
            </div>

        </div>
    </div>
);

const RankList = async ({ page = 1, limit = 1 }: { page: number, limit: number }) => {

    const universities = await api.university.getRankList({ page, limit });

    return (
        <div className="space-y-4">
            {universities.map((university) => (
                <UniversityCard key={university.id} university={university} />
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
                    href={`/rank?page=${Math.max(1, page - 1)}`}
                    className={`px-4 py-2 rounded ${page <= 1 ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-blue-500 text-white hover:bg-blue-600'}`}
                >
                    上一页
                </Link>
                <Link
                    href={`/rank?page=${page + 1}`}
                    className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                >
                    下一页
                </Link>
            </div>
        </div>
    );
};

export default RankPage;