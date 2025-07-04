import React from 'react';
import { GraduationCap, BookMarked, Award, Star, ShieldCheck, Trophy } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { DisciplineStatsZh } from '~/types/university';

// Mock data from your API
const apiData = {
    phd_first_level_discipline: 57,
    phd_professional_degree: 1,
    master_first_level_discipline: 64,
    master_professional_degree: 12, // Example of missing data
    national_key_first_level: 22,
    national_key_second_level: 15,
};

// --- Reusable Sub-components ---

const StatCard = ({ label, value, icon, colorClass }: { label: string, value: number, icon: React.ReactNode, colorClass: string }) => {
    if (!value) {
        return null;
    }

    return (
        <div className={`p-1 rounded-xl shadow-sm flex items-center space-x-4 transition-all duration-300 hover:shadow-md hover:-translate-y-1 ${colorClass}`}>
            <div className="flex-shrink-0">
                {icon}
            </div>
            <div className="flex-grow">
                <div className="text-3xl font-bold text-gray-900">{value}</div>
                <div className="text-sm text-gray-700 mt-1">{label}</div>
            </div>
        </div>
    );
};

// --- The Main Component (V2) ---

const disciplineStats = ({ data }: { data: DisciplineStatsZh }) => {
    const t = useTranslations("disciplineStats");
    const phdIconList = [<GraduationCap size={32} className="text-blue-600" />, <Trophy size={32} className="text-blue-600" />]
    const masterIconList = [<BookMarked size={32} className="text-blue-600" />, <ShieldCheck size={32} className="text-blue-600" />]
    const subjectIconList = [<Award size={32} className="text-blue-600" />, <Star size={32} className="text-blue-600" />]
    const colorClass = {
        "phd": "bg-blue-50 border border-blue-100",
        "master": "bg-purple-50 border border-purple-100",
        "subject": "bg-amber-50 border border-amber-100",
    }

    return (
        <div className="w-full h-full">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 ">
                {data.phd?.map((item, index) => (
                    <StatCard
                        key={item.name}
                        label={t(item.name)}
                        value={item.num}
                        icon={phdIconList[index]}
                        colorClass={colorClass.phd}
                    />
                ))}

                {data.master?.map((item, index) => (
                    <StatCard
                        key={item.name}
                        label={t(item.name)}
                        value={item.num}
                        icon={masterIconList[index]}
                        colorClass={colorClass.master}
                    />
                ))}
                {data.subject?.map((item, index) => (
                    <StatCard
                        key={item.name}
                        label={t(item.name)}
                        value={item.num}
                        icon={subjectIconList[index]}
                        colorClass={colorClass.subject}
                    />
                ))}
            </div>
        </div>
    );
};
export default disciplineStats
