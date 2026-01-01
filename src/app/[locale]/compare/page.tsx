'use client'
import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useUniversityCompare } from "~/app/hooks/useUniversityCompare";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "~/components/ui/table";
import { cn } from "~/lib/utils";
import type { CompareUniversityEntity } from "~/types/university";

// --- components/comparison-table.tsx ---
function ComparisonTable({ universities }: { universities: CompareUniversityEntity[] }) {
    const parameters: { label: string; key: keyof CompareUniversityEntity, higherIsBetter: boolean }[] = [
        { label: "成立年份", key: "inception", higherIsBetter: false },
        // { label: "所在国家", key: "country", higherIsBetter: true }, // Not a score, but can be displayed
        // { label: "声誉", key: "reputation", higherIsBetter: true },
        // { label: "学术表现", key: "academic", higherIsBetter: true },
        // { label: "资金", key: "funding", higherIsBetter: true },
        // { label: "师资", key: "faculty", higherIsBetter: true },
        // { label: "校友", key: "alumni", higherIsBetter: true },        { label: "成立年份", key: "founded", higherIsBetter: false },
        { label: "所在国家", key: "countryAlpha2", higherIsBetter: true }, // Not a score, but can be displayed
        // { label: "地区", key: "continent", higherIsBetter: true },
        { label: "排名", key: "rank", higherIsBetter: false },
        { label: "分数", key: "final_score", higherIsBetter: true },
        { label: "校友评分", key: "alumni_score", higherIsBetter: true },
        { label: "师资评分", key: "faculty_score", higherIsBetter: true },
        { label: "资金评分", key: "funding_score", higherIsBetter: true },
        { label: "学术评分", key: "academic_score", higherIsBetter: true },
        { label: "声誉评分", key: "reputation_score", higherIsBetter: true },
    ];

    const findBestValue = (key: keyof CompareUniversityEntity, higherIsBetter: boolean) => {
        const values = universities.map(u => u[key]).filter(v => typeof v === 'number') as number[];
        if (values.length === 0) return null;
        return higherIsBetter ? Math.max(...values) : Math.min(...values);
    };

    return (
        <div className="rounded-lg border shadow-sm overflow-hidden">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="font-semibold w-1/4">University</TableHead>
                        {universities.map(uni => (
                            <TableHead key={uni.id} className="text-center">
                                <div className="flex flex-col items-center gap-2 ">
                                    <img src={"https://seahz.knogen.com:10444/buckets/univ-rank" + uni.logo + "?width=62"} alt={`${uni.name} logo`} className="w-10 h-10 rounded-full" />
                                    <span className="font-medium">{uni.name}</span>
                                </div>
                            </TableHead>
                        ))}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {parameters.map(param => {
                        const bestValue = findBestValue(param.key, param.higherIsBetter);
                        return (
                            <TableRow key={param.key} className="transition-colors hover:bg-muted/50">
                                <TableCell className="font-medium text-muted-foreground">{param.label}</TableCell>
                                {universities.map(uni => {
                                    const value = uni[param.key];
                                    const isBest = value === bestValue;
                                    return (
                                        <TableCell key={uni.id} className={cn("text-center text-lg", isBest && "font-bold text-primary")}>
                                            <motion.div
                                                className="flex items-center justify-center gap-1"
                                                initial={{ scale: 0.9, opacity: 0.8 }}
                                                animate={{ scale: 1, opacity: 1 }}
                                                transition={{ duration: 0.3 }}
                                            >
                                                {isBest && typeof value === 'number' && <Star className="w-4 h-4 text-amber-400 fill-current" />}
                                                <span>{value}</span>
                                            </motion.div>
                                        </TableCell>
                                    );
                                })}
                            </TableRow>
                        );
                    })}
                </TableBody>
            </Table>
        </div>
    );
}


const ComparePage = () => {
    const t = useTranslations();
    const language = useLocale();
    // console.log("id", params.id);

    const searchParams = useSearchParams();

    const rank = searchParams.get('ids');
    console.log("Rank IDs:", rank);
    const { data, isLoading } = useUniversityCompare(rank?.split(',') || [], language);
    // For now, we'll use the mock data regardless of the id.
    // In a real app, you'd fetch data based on the id.
    // const university = universityDetailsMock;
    console.log("Compare Data:", data);
    return (
        <div className="min-h-screen bg-background p-6 animate-fade-in">
            <div className="max-w-7xl mx-auto">
                <div className="mb-8">
                    <h1 className="text-4xl font-bold mb-2 text-primary font-serif">
                        <ComparisonTable universities={data ?? []} />
                    </h1>
                </div>
            </div>
        </div>
    );
};

export default ComparePage;
