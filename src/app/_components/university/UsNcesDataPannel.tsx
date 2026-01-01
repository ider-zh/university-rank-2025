import React, { useState, createContext, useContext, forwardRef } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend } from 'recharts';
import { motion } from 'framer-motion';
import {
    GraduationCap, BarChart3, Landmark, Users, BookOpen, Target, DollarSign, Percent, TrendingUp, Scale,
    BrainCircuit, FileText, UserCheck, Calendar, Award, University, UsersRound, Ratio, LineChart,
    BookCopy, PenTool, Languages, Calculator, Building, Users2, Globe,
    SirenIcon,
} from 'lucide-react';

import { useTranslations } from 'next-intl';
import UsCampusSafety from './UsCampusSafety';
import type { UsNcesUniversityData } from '~/types/university';


// import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card';
import { Card as BasicCard } from '~/components/ui/card';
import HelpCard from '../HelpCard';
// --- Helper Components ---
const Card = forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<typeof motion.div>>(({ className, ...props }, ref) => (
    <motion.div ref={ref} className={`bg-white dark:bg-gray-900/50 border-0 border-gray-200 dark:border-gray-800 rounded-xl shadow-sm hover:shadow-lg transition-shadow duration-300 flex flex-col h-full ${className}`} {...props} />
));

const CardHeader = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(({ className, ...props }, ref) => <div ref={ref} className={`flex items-center p-4 border-b border-gray-200 dark:border-gray-800 ${className}`} {...props} />);
const CardTitle = forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLHeadingElement>>(({ className, ...props }, ref) => <h3 ref={ref} className={`text-base font-semibold text-gray-800 dark:text-gray-100 ml-3 ${className}`} {...props} />);
const CardContent = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(({ className, ...props }, ref) => <div ref={ref} className={`p-4 flex-grow ${className}`} {...props} />);

type StatItemProps = {
    icon: React.ElementType;
    label: React.ReactNode;
    value: React.ReactNode;
    unit?: React.ReactNode;
    tooltip?: string;
};

const StatItem: React.FC<StatItemProps> = ({ icon: Icon, label, value, unit, tooltip }) => (
    <div className="flex items-center justify-between py-2.5 border-b border-gray-100 dark:border-gray-800/50 last:border-b-0" title={tooltip}>
        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400"><Icon className="w-4 h-4 mr-2 text-gray-400 dark:text-gray-500" /><span>{label}</span></div>
        <div className="text-sm font-medium text-gray-800 dark:text-gray-200">{value}{unit && <span className="text-xs text-gray-500 dark:text-gray-400 ml-1">{unit}</span>}</div>
    </div>
);

// --- Visual Components ---
const Gauge = ({ value, label, color = 'indigo' }: { value: number; label: string; color?: string }) => {
    const r = 38;
    const circ = 2 * Math.PI * r;
    const strokePct = ((100 - value) * circ) / 100;
    const colorClasses: Record<string, string> = { indigo: 'text-indigo-500', green: 'text-green-500', sky: 'text-sky-500' };
    return (
        <div className="flex flex-col items-center justify-center text-center">
            <div className="relative w-24 h-24">
                <svg className="w-full h-full" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r={r} fill="transparent" strokeDasharray={circ} strokeDashoffset="0" className="stroke-current text-gray-200 dark:text-gray-700" strokeWidth={10}></circle>
                    <circle cx="50" cy="50" r={r} fill="transparent" strokeDasharray={circ} strokeDashoffset={strokePct} transform="rotate(-90 50 50)" className={`stroke-current ${colorClasses[color]}`} strokeLinecap="round" strokeWidth={10}></circle>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-xl font-bold text-gray-800 dark:text-gray-100">{value.toFixed(1)}%</span>
                </div>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">{label}</p>
        </div>
    );
};
const ScoreRangeBar = ({ label, icon: Icon, range, max, color = 'green' }: { label: string; icon: React.ElementType; range: [number, number]; max: number; color?: string }) => {
    const t = useTranslations("us_nces_pannal");
    const from = range[0]; const to = range[1]; const fromPct = (from / max) * 100; const widthPct = ((to - from) / max) * 100;
    const colorClasses: Record<string, string> = { green: 'bg-green-500', blue: 'bg-blue-500', purple: 'bg-purple-500', red: 'bg-red-500' };
    return (<div className="my-3"><div className="flex justify-between items-center mb-1"><div className="flex items-center text-sm text-gray-600 dark:text-gray-400"><Icon className="w-4 h-4 mr-2" /><span>{label}</span></div><span className="text-sm font-semibold text-gray-800 dark:text-gray-200">{`${from}-${to}`}</span></div><div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5"><div className={`h-2.5 rounded-full ${colorClasses[color]}`} style={{ marginLeft: `${fromPct}%`, width: `${widthPct}%` }}></div></div></div>);
};

// --- Chart Components ---
const MajorsPieChart = ({ data }: { data: Array<{ name: string; value: number }> }) => {

    const t = useTranslations("us_nces_pannal");
    const COLORS = [
        '#0088FE', // blue
        '#00C49F', // teal
        '#FFBB28', // yellow
        '#AF19FF', // purple
        '#FF19AF', // pink
        '#19AFFF', // light blue
        '#FF5733', // red-orange
        '#FF6F61', // coral
        '#C70039', // dark red
        '#2ECC40', // green
        '#FF8042', // orange
    ];
    const translatedData = data.map(major => ({ ...major, name: t(`majors.${major.name}`) }));
    console.log("translatedData", translatedData)
    return (<ResponsiveContainer width="100%" height={250}>
        <PieChart>
            <Pie data={translatedData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} fill="#8884d8" paddingAngle={2} dataKey="value" nameKey="name" stroke="none">
                {data.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
            </Pie>
            <RechartsTooltip content={({ active, payload }) => { if (active && payload?.length) { return (<div className="bg-white/80 dark:bg-black/80 backdrop-blur-sm p-2 border border-gray-300 dark:border-gray-700 rounded-lg shadow-lg"><p className="font-bold text-gray-800 dark:text-gray-100">{`${payload[0].name}`}</p><p className="text-sm text-indigo-500 dark:text-indigo-400">{`占比: ${payload[0].value}%`}</p></div>); } return null; }} />
            {/* <Legend iconSize={14} layout="vertical" verticalAlign="middle" align="right" wrapperStyle={{ fontSize: '12px', marginTop: '10px' }} /> */}
            <Legend
                iconSize={14}
                layout="vertical"
                verticalAlign="middle"
                align="right"
                wrapperStyle={{ fontSize: '12px', marginTop: '10px' }}
                content={renderLegend}
            />
        </PieChart>
    </ResponsiveContainer>);
};

const renderLegend = (props: any) => {
    const { payload } = props;
    return (
        <div className='align-right flex flex-col'>
            {
                payload
                    .reverse()
                    .sort((a: any, b: any) => {
                        // If a.value is "Other", put it last
                        if (a.value === "Other") return 1;
                        if (b.value === "Other") return -1;
                        // Otherwise, sort by value descending
                        return b.payload.value - a.payload.value;
                    })
                    .map((entry: any, index: number) => (
                        <span key={`item-${index}`}>
                            <div style={{ display: 'inline-block', width: '12px', height: '12px', backgroundColor: entry.color }}></div>
                            {entry.value}
                        </span>
                    ))
            }
        </div>
    );
}

const RaceRadarChart = ({ data }: { data: Array<{ name: string; value: number }> }) => {
    const t = useTranslations("us_nces_pannal");
    const fullMark = data?.length > 0 ? Math.ceil(Math.max(...data.map(d => d.value)) / 10) * 10 : 0;
    const translatedData = data.map(race => ({ ...race, subject: race.name, name: t(`races.${race.name}`) }));
    return (<ResponsiveContainer width="100%" height={250}><RadarChart cx="50%" cy="50%" outerRadius="80%" data={translatedData}><PolarGrid stroke="#e5e7eb" /><PolarAngleAxis dataKey="name" tick={{ fill: '#6b7280', fontSize: 12 }} /><PolarRadiusAxis angle={30} domain={[0, fullMark]} tick={{ fill: '#9ca3af', fontSize: 10 }} /><Radar name="分布" dataKey="value" stroke="#8884d8" fill="rgba(139, 92, 246, 0.4)" fillOpacity={0.8} /><RechartsTooltip content={({ active, payload }) => { if (active && payload?.length) { const { name, value } = payload[0].payload; return (<div className="bg-white/80 dark:bg-black/80 backdrop-blur-sm p-2 border border-gray-300 dark:border-gray-700 rounded-lg shadow-lg"><p className="text-sm font-bold text-gray-800 dark:text-gray-100">{`${name}: ${value.toFixed(2)}%`}</p></div>); } return null; }} /></RadarChart></ResponsiveContainer>);
};

// --- Main Component ---
function UniversityDashboard({ data: initialData }: { data: UsNcesUniversityData }) {
    const t = useTranslations("us_nces_pannal");
    const data = initialData || {};

    const cardVariants = { hidden: { opacity: 0, y: 20 }, visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5, ease: "easeOut" as const } }) };
    const formatCurrency = (value: number | null) => (value != null) ? `$${new Intl.NumberFormat('en-US').format(value)}` : 'N/A';
    const formatPercent = (value: number | null) => (value != null) ? `${value.toFixed(2)}%` : 'N/A';

    const earningsGrowth = (data.outcomes?.earnings?.median_10yr != null && data.outcomes?.earnings?.median_6yr != null)
        ? ((data.outcomes.earnings.median_10yr - data.outcomes.earnings.median_6yr) / data.outcomes.earnings.median_6yr) * 100
        : null;

    // --- Module Visibility Checks ---
    const showAdmission = data.admission && (data.admission.rate != null || data.admission.graduation_rate_4yr != null || data.admission.graduation_rate_6yr != null);
    const showAcademicEnv = data.academics && (data.academics.retention_rate != null || data.academics.student_faculty_ratio != null || data.academics.avg_faculty_salary != null || data.academics.faculty_alien != null);
    const showOutcomes = data.outcomes && (data.outcomes.earnings?.median_10yr != null || data.outcomes.median_debt != null || data.outcomes.repayment_rate_3yr != null);
    const showSat = data.academics?.sat && (data.academics.sat.average != null || data.academics.sat.math_range != null || data.academics.sat.reading_range != null);
    const showAct = data.academics?.act && (data.academics.act.composite_range != null || data.academics.act.english_range != null || data.academics.act.math_range != null || data.academics.act.writing_range != null);
    const showCost = data.cost && (data.cost.average_annual_cost != null || data.cost.net_price != null || data.cost?.tuition?.in_state != null || data.cost?.tuition?.out_of_state != null || data.cost.room_and_board != null);
    const showDiversity = data.diversity && (data.diversity.total_undergrads != null || data.diversity.average_age_of_entry != null || data.diversity.gender_ratio != null || data.diversity?.race_distribution || data.diversity.undergraduate_alien != null);
    const showMajors = data.majors && data.majors.length > 0;
    const showCampusSafety = data.campus_safety && data.campus_safety.length > 0;
    console.log("data.cost", data.cost)
    return (
        <div className="dark:bg-gray-950 min-h-screen pt-4 sm:pt-6 lg:pt-8">
            <div className="grid grid-cols-12 gap-6">
                {data.admission && showAdmission && <Card custom={0} initial="hidden" animate="visible" variants={cardVariants} className="col-span-12 xl:col-span-4 lg:col-span-6 md:col-span-6 ">
                    <CardHeader>
                        <Target className="text-indigo-500" />
                        <CardTitle>{t('admissionTitle',)}</CardTitle><HelpCard file="admissions-help.md" className="mt-0 pt-0 ml-2" />
                    </CardHeader>
                    <CardContent className="flex justify-around items-center p-0!">
                        {data.admission.rate != null && <Gauge value={data.admission.rate} label={t('admissionRate',)} color="indigo" />}
                        {data.admission.graduation_rate_4yr != null && <Gauge value={data.admission.graduation_rate_4yr} label={t('gradRate4yr',)} color="green" />}
                        {data.admission.graduation_rate_6yr != null && <Gauge value={data.admission.graduation_rate_6yr} label={t('gradRate6yr',)} color="sky" />}
                    </CardContent>
                </Card>}


                {data.academics && showSat && <Card custom={3} initial="hidden" animate="visible" variants={cardVariants} className="col-span-12 xl:col-span-4 lg:col-span-6 md:col-span-6">
                    <CardHeader><BookOpen className="text-green-500" />
                        <CardTitle>{t('satTitle',)}</CardTitle>
                        <HelpCard file="sat-help.md" className="mt-0 pt-0 ml-2" />
                    </CardHeader>
                    <CardContent>
                        {data.academics?.sat?.average != null && <div className="text-center">
                            {/* <p className="text-sm text-gray-500">{t('satAverage',)}</p>
                            <p className="text-5xl font-bold text-green-600 dark:text-green-400">{data.academics.sat.average}</p>
                            {data.academics.sat.total_range && <p className="text-xs text-gray-400">{t('satTotalRange',)}: {data.academics.sat.total_range.join('-')}</p>} */}
                            {data.academics.sat.total_range && <><p className="text-sm text-gray-500">{t('satTotalRange',)}</p>
                                <p className="text-5xl font-bold text-green-600 dark:text-green-400">{data.academics.sat.total_range.join('-')}</p></>}
                            <p className="text-xs text-gray-400">{t('satAverage',)}:{data.academics.sat.average}</p>
                        </div>}
                        {/* {data.academics.sat.writing_range && <ScoreRangeBar label={t('actWriting',)} icon={PenTool} range={data.academics.sat.writing_range} max={800} color="blue" />} */}
                        {data.academics?.sat?.math_range && <ScoreRangeBar label={t('satMath',)} icon={Calculator} range={data.academics.sat.math_range} max={800} color="blue" />}
                        {data.academics?.sat?.reading_range && <ScoreRangeBar label={t('satReading',)} icon={BookCopy} range={data.academics.sat.reading_range} max={800} color="green" />}
                    </CardContent>
                </Card>}

                {data.academics && showAct && <Card custom={4} initial="hidden" animate="visible" variants={cardVariants} className="col-span-12 xl:col-span-4 lg:col-span-6 md:col-span-6">
                    <CardHeader><BrainCircuit className="text-purple-500" />
                        <CardTitle>{t('actTitle',)}</CardTitle>
                        <HelpCard file="act-help.md" className="mt-0 pt-0 ml-2" />
                    </CardHeader>
                    <CardContent>
                        {data.academics?.act?.composite_range && (
                            <div className="flex flex-col justify-center items-center h-full text-center flex-1">
                                <p className="text-sm text-gray-500">{t('actComposite',)}</p>
                                <p className="text-5xl font-bold text-purple-600 dark:text-purple-400">{data.academics.act.composite_range.join('-')}</p>
                                <p className="text-xs text-gray-400">&nbsp;</p>
                            </div>
                        )}
                        {/* {data.academics?.act?.composite_range && <div className="text-center">
                            <p className="text-sm text-gray-500">{t('actComposite',)}</p>
                            <p className="text-5xl font-bold text-purple-600 dark:text-purple-400">{data.academics.act.composite_range.join('-')}</p>
                            <p className="text-xs text-gray-400">&nbsp;</p>
                        </div>} */}
                        {/* {data.academics?.act?.math_range && <ScoreRangeBar label={t('actMath',)} icon={Calculator} range={data.academics.act.math_range} max={36} color="blue" />}
                        {data.academics?.act?.english_range && <ScoreRangeBar label={t('actEnglish',)} icon={Languages} range={data.academics.act.english_range} max={36} color="purple" />} */}
                        {/* {data.academics.act.writing_range && <ScoreRangeBar label={t('actWriting',)} icon={PenTool} range={data.academics.act.writing_range} max={12} color="red" />} */}
                    </CardContent>
                </Card>}
                {data.academics && showAcademicEnv && <Card custom={1} initial="hidden" animate="visible" variants={cardVariants} className="col-span-12 xl:col-span-4 lg:col-span-6 md:col-span-6">
                    <CardHeader><Building className="text-teal-500" />
                        <CardTitle>{t('academicEnvTitle',)}</CardTitle>
                        <HelpCard file="academic-help.md" className="mt-0 pt-0 ml-2" />
                    </CardHeader>
                    <CardContent>
                        {data.academics.retention_rate != null && <StatItem icon={UserCheck} label={t('retentionRate',)} value={formatPercent(data.academics.retention_rate)} />}
                        {data.academics.student_faculty_ratio != null && <StatItem icon={Users2} label={t('studentFacultyRatio',)} value={`1 : ${data.academics.student_faculty_ratio}`} />}
                        {data.academics.avg_faculty_salary != null && <StatItem icon={DollarSign} label={t('avgFacultySalary',)} value={formatCurrency(data.academics.avg_faculty_salary)} />}
                        {data.academics.faculty_alien != null && <StatItem icon={GraduationCap} label={t('facultyAlien',)} value={formatPercent(data.academics.faculty_alien)} />}
                    </CardContent>
                </Card>}

                {data.outcomes && showOutcomes && <Card custom={2} initial="hidden" animate="visible" variants={cardVariants} className="col-span-12 xl:col-span-4 lg:col-span-6 md:col-span-6">
                    <CardHeader><LineChart className="text-red-500" />
                        <CardTitle>{t('outcomesTitle',)}</CardTitle>
                        <HelpCard file="outcome-help.md" className="mt-0 pt-0 ml-2" />
                    </CardHeader>
                    <CardContent>
                        {data.outcomes.earnings?.median_10yr != null && <div className="text-center mb-2">
                            <p className="text-xs text-gray-500">{t('earnings10yr',)}</p>
                            <p className="text-2xl font-bold text-red-500 dark:text-red-400">{formatCurrency(data.outcomes.earnings.median_10yr)}</p>
                            {earningsGrowth != null && <div className="text-xs text-green-600 dark:text-green-400 mt-1"><span>{t('earningsGrowth',)} {earningsGrowth.toFixed(1)}%</span></div>}
                        </div>}
                        {data.outcomes.median_debt != null && <StatItem icon={Scale} label={t('medianDebt',)} value={formatCurrency(data.outcomes.median_debt)} />}
                        {data.outcomes.repayment_rate_3yr != null && <StatItem icon={Percent} label={t('repaymentRate3yr',)} value={formatPercent(data.outcomes.repayment_rate_3yr)} />}
                    </CardContent>
                </Card>}

                {data.cost && showCost && <Card custom={5} initial="hidden" animate="visible" variants={cardVariants} className="col-span-12 xl:col-span-4 lg:col-span-6 md:col-span-6">
                    <CardHeader><Landmark className="text-blue-500" />
                        <CardTitle>{t('costTitle',)}</CardTitle>
                        <HelpCard file="cost-help.md" className="mt-0 pt-0 ml-2" />
                    </CardHeader>
                    <CardContent>
                        {(data.cost.average_annual_cost != null || data.cost.net_price != null) && <div className="grid grid-cols-2 gap-2 text-center mb-2">
                            {data.cost.average_annual_cost != null && <div><p className="text-xs text-gray-500">{t('avgAnnualCost',)}</p><p className="text-xl font-semibold text-gray-800 dark:text-gray-100">{formatCurrency(data.cost.average_annual_cost)}</p></div>}
                            {data.cost.net_price != null && <div><p className="text-xs text-blue-500">{t('netPrice',)}</p><p className="text-xl font-bold text-blue-600 dark:text-blue-400">{formatCurrency(data.cost.net_price)}</p></div>}
                        </div>}
                        {data.cost.tuition?.in_state != null && <StatItem icon={DollarSign} label={t('tuition',)} value={formatCurrency(data.cost.tuition.in_state)} />}
                        {data.cost.room_and_board != null && <StatItem icon={FileText} label={t('roomAndBoard',)} value={formatCurrency(data.cost.room_and_board)} />}
                        {data.cost.financial_aid?.pell_grant_rate != null && <StatItem icon={Percent} label={t('pellGrantRate',)} value={formatPercent(data.cost.financial_aid.pell_grant_rate)} />}
                        {data.cost.financial_aid?.federal_loan_rate != null && <StatItem icon={Percent} label={t('federalLoanRate',)} value={formatPercent(data.cost.financial_aid.federal_loan_rate)} />}
                    </CardContent>
                </Card>}

                {data.diversity && showDiversity && <Card custom={6} initial="hidden" animate="visible" variants={cardVariants} className="col-span-12 xl:col-span-4 lg:col-span-6 md:col-span-6">
                    <CardHeader><Users className="text-yellow-500" />
                        <CardTitle>{t('diversityTitle',)}</CardTitle>
                        <HelpCard file="student-diversity-help.md" className="mt-0 pt-0 ml-2" />
                    </CardHeader>
                    <CardContent>
                        <div className="flex text-center mb-2">
                            {data.diversity.total_undergrads != null && <div className="flex-1"><p className="text-xl font-bold">{new Intl.NumberFormat('en-US').format(data.diversity.total_undergrads)}</p><p className="text-xs text-gray-500">{t('totalUndergrads',)}</p></div>}

                            {data.diversity.undergraduate_alien != null && <div className="flex-1"><p className="text-xl font-bold">{formatPercent(data.diversity.undergraduate_alien)}</p><p className="text-xs text-gray-500">{t('undergradAlien',)}</p></div>}

                            {data.diversity.average_age_of_entry != null && <div className="flex-1"><p className="text-xl font-bold">{data.diversity.average_age_of_entry}<span className="text-sm">{t('years',)}</span></p><p className="text-xs text-gray-500">{t('avgEntryAge',)}</p></div>}

                            {data.diversity.gender_ratio != null && <div className="flex-1"><p className="text-xl font-bold">{formatPercent(data.diversity.gender_ratio)}</p><p className="text-xs text-gray-500">{t('femaleRatio',)}</p></div>}
                        </div>
                        {data.diversity.race_distribution && data.diversity.race_distribution.length > 0 && <RaceRadarChart data={data.diversity.race_distribution} />}
                    </CardContent>
                </Card>}

                {showMajors && <Card custom={7} initial="hidden" animate="visible" variants={cardVariants} className="col-span-12 xl:col-span-4 lg:col-span-6 md:col-span-6">
                    <CardHeader><BarChart3 className="text-orange-500" />
                        <CardTitle>{t('majorsTitle',)}</CardTitle>
                        <HelpCard file="popular-majors-help.md" className="mt-0 pt-0 ml-2" />
                    </CardHeader>
                    <CardContent>{data.majors && <MajorsPieChart data={data.majors} />}</CardContent>
                </Card>}

                {data.campus_safety && showCampusSafety &&
                    <Card custom={8} initial="hidden" animate="visible" variants={cardVariants} className="col-span-12 xl:col-span-4 lg:col-span-6 md:col-span-6">
                        <CardHeader><SirenIcon className="text-orange-500" /><CardTitle>{t('securityTitle',)}</CardTitle>
                            <HelpCard file="security-help.md" className="mt-0 pt-0 ml-2" /></CardHeader>
                        <CardContent className='pt-1 pb-1'>
                            <UsCampusSafety data={data.campus_safety} className='col-span-12 xl:col-span-4 lg:col-span-6 md:col-span-6' />
                        </CardContent>
                    </Card>
                }
            </div>
        </div>
    );
}

// Wrapper component to provide context
export default UniversityDashboard