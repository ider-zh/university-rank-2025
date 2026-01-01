import React from "react";
import { cn } from "~/lib/utils";


// --- 1. 数据和类型定义 ---
const SAFETY_CATEGORIES = [
    'Violent Crimes', 'Property Crimes', 'VAWA Offenses',
    'Hate Crimes', 'Disciplinary Actions', 'Fires',
];

export type SafetyDataItem = {
    year: string;
    event_type: string;
    value: number;
};



import {
    FlameIcon, ShieldMinusIcon, HouseIcon, TriangleAlertIcon, BanIcon, ScaleIcon
} from 'lucide-react';
import type { LucideProps } from 'lucide-react';
import { useTranslations } from "next-intl";
// 使用 Lucide-React 图标的 SVG 路径更新
const ICONS: Record<string, React.ComponentType<LucideProps>> = {
    'Violent Crimes': ShieldMinusIcon,
    'Property Crimes': HouseIcon,
    'VAWA Offenses': TriangleAlertIcon,
    'Hate Crimes': BanIcon,
    'Disciplinary Actions': ScaleIcon,
    'Fires': FlameIcon,
};

const SafetyMetricCard = ({ title, value }: { title: string, value: number }) => {
    const t = useTranslations('us_ed_campussafety');

    const getRiskProfile = (value: number) => {
        if (value <= 1) return {
            level: t('Safe'),
            textColor: 'text-green-500',
            glowColor: 'shadow-green-500/20',
        };
        if (value <= 20) return {
            level: t('Low Risk'),
            textColor: 'text-yellow-500',
            glowColor: 'shadow-yellow-500/30',
        };
        if (value <= 60) return {
            level: t('Moderate Risk'),
            textColor: 'text-orange-500',
            glowColor: 'shadow-orange-500/30',
        };
        return {
            level: t('High Risk'),
            textColor: 'text-red-500',
            glowColor: 'shadow-red-500/40',
        };
    };

    const { level, textColor, glowColor } = getRiskProfile(value);
    const IconComponent = ICONS[title] || ScaleIcon;

    return (
        <div className={cn(
            "relative flex flex-col p-4 bg-white/80 dark:bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-200/80 dark:border-gray-700/60 shadow-lg transition-all duration-300",
            glowColor
        )}>
            <div className="flex items-center justify-between mb-1">
                <p className="text-xs font-semibold text-gray-600 dark:text-gray-300">{t(title)}</p>
                <div className="w-8 h-8 flex items-center justify-center bg-gray-200/50 dark:bg-gray-700/50 rounded-lg">
                    <IconComponent size={16} />
                </div>
            </div>
            <div className="flex-grow flex items-center justify-center">
                <span className={cn("text-4xl font-bold tracking-tighter", textColor)}>{value}</span>
            </div>
            <div className="text-center mt-2">
                <span className={cn("text-xs font-medium px-2 py-1 rounded-full", textColor, "bg-gray-200/50 dark:bg-gray-700/50")}>
                    {level}
                </span>
            </div>
        </div>
    );
};

// --- 3. 主组件 ---
const CampusSafetyDashboard = ({ data, className = '' }: { data: SafetyDataItem[], className: string }) => {
    const t = useTranslations('us_ed_campussafety');
    const { processedData, availableYears } = React.useMemo(() => {

        const yearSet = new Set<string>();
        const aggregatedData = data.reduce((acc: Record<string, number>, item) => {
            const key = `${item.year}-${item.event_type}`;
            acc[key] = (acc[key] || 0) + item.value;
            return acc;
        }, {});
        const processedData: Record<string, Record<string, number>> = {};
        for (const key in aggregatedData) {
            const parts = key.split('-');
            const year = parts[0];
            const event_type = parts.slice(1).join('-');
            if (year && event_type && aggregatedData[key] !== undefined) {
                if (!processedData[year]) processedData[year] = {};
                processedData[year][event_type] = aggregatedData[key];
                yearSet.add(year);
            }
        }
        const sortedYears = Array.from(yearSet).sort((a, b) => b.localeCompare(a));
        return { processedData, availableYears: sortedYears };
    }, [data]);

    const [selectedYear, setSelectedYear] = React.useState(availableYears[0] || new Date().getFullYear().toString());
    const [isDarkMode, setIsDarkMode] = React.useState(false);

    React.useEffect(() => {
        const root = window.document.documentElement;
        if (isDarkMode) {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }
    }, [isDarkMode]);

    const currentYearData = processedData[selectedYear] || {};

    return (
        <div className={cn("w-full max-w-4xl bg-white/60 dark:bg-gray-800/30 backdrop-blur-xl  rounded-2xl ", className)}>
            <div className="flex items-center gap-2 mr-0 sm:mt-0 justify-end absolute right-0 top-[-2.5em]">
                <select
                    id="year-select"
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(e.target.value)}
                    className="custom-select text-sm shadow-sm bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white rounded-md"
                >
                    {availableYears.map((year) => <option key={year} value={year}>{year} {t('year')}</option>)}
                </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-2 pt-3 mb-0">
                {SAFETY_CATEGORIES.map((category) => {
                    const value = currentYearData[category] || 0;
                    return <SafetyMetricCard key={category} title={category} value={value} />;
                })}
            </div>
        </div>
    );
};

export default CampusSafetyDashboard