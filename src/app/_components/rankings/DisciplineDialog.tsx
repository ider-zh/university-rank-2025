


import React, { useState } from 'react';
import {
    Paintbrush,
    Leaf,
    Briefcase,
    FlaskConical,
    Code,
    Landmark,
    Cog,
    Wind,
    Globe,
    Mountain,
    Scroll,
    Layers,
    Sigma,
    Stethoscope,
    BrainCircuit,
    Atom,
    Scale,
    Brain,
    Users,
    XCircle,
    ChevronDown,
    Check,
    type LucideIcon,
} from 'lucide-react';
import type { DisciplineType } from '~/types/university';

// --- 模拟 shadcn/ui 组件 ---
// 在实际项目中，您会从 'cmdk' 和 '@radix-ui/react-dialog' 等库中导入这些组件
// 为了在这个环境中独立运行，我们在这里创建了它们的简化版本。


import {
    Dialog,
    DialogContent,
    DialogTrigger,
    DialogHeader,
    DialogDescription,
    DialogTitle,
} from "~/components/ui/dialog";
import { useTranslations } from 'next-intl';

// const Dialog = ({ open, onOpenChange, children }) => {
//     if (!open) return null;
//     return (
//         <div
//             className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
//             onClick={() => onOpenChange(false)}
//         >
//             <div
//                 className="fixed left-1/2 top-1/2 z-50 w-full max-w-2xl -translate-x-1/2 -translate-y-1/2 rounded-xl border bg-white p-6 shadow-2xl duration-200"
//                 onClick={(e) => e.stopPropagation()}
//             >
//                 {children}
//             </div>
//         </div>
//     );
// };

// const DialogTrigger = ({ children, onClick }) => {
//     return React.cloneElement(children, { onClick });
// };

// const DialogContent = ({ children }) => <div>{children}</div>;
// const DialogHeader = ({ children }) => <div className="mb-4 text-center">{children}</div>;
// const DialogTitle = ({ children }) => <h2 className="text-2xl font-bold tracking-tight text-gray-800">{children}</h2>;
// const DialogDescription = ({ children }) => <p className="text-sm text-gray-500 mt-1">{children}</p>;

// --- 学科数据、图标和颜色映射 ---

const disciplineList: DisciplineType[] = [
    "Art", "Biology", "Business", "Chemistry", "Computer science",
    "Economics", "Engineering", "Environmental science", "Geography",
    "Geology", "History", "Materials science", "Mathematics", "Medicine",
    "Philosophy", "Physics", "Political science", "Psychology", "Sociology",
];

const iconMap: Record<string, LucideIcon> = {
    "Art": Paintbrush, "Biology": Leaf, "Business": Briefcase, "Chemistry": FlaskConical,
    "Computer science": Code, "Economics": Landmark, "Engineering": Cog,
    "Environmental science": Wind, "Geography": Globe, "Geology": Mountain, "History": Scroll,
    "Materials science": Layers, "Mathematics": Sigma, "Medicine": Stethoscope,
    "Philosophy": BrainCircuit, "Physics": Atom, "Political science": Scale,
    "Psychology": Brain, "Sociology": Users,
};

// (更新) 为每个学科定义专属颜色, 增加边框和渐变背景色用于高亮
const colorMap: Record<string, { text: string; hoverBg: string; border: string; bg: string; badge: string; }> = {
    "Art": { text: "text-purple-600", hoverBg: "hover:bg-purple-100", border: "border-purple-600", bg: "bg-purple-50", badge: "bg-purple-600" },
    "Biology": { text: "text-green-600", hoverBg: "hover:bg-green-100", border: "border-green-600", bg: "bg-green-50", badge: "bg-green-600" },
    "Business": { text: "text-blue-600", hoverBg: "hover:bg-blue-100", border: "border-blue-600", bg: "bg-blue-50", badge: "bg-blue-600" },
    "Chemistry": { text: "text-teal-600", hoverBg: "hover:bg-teal-100", border: "border-teal-600", bg: "bg-teal-50", badge: "bg-teal-600" },
    "Computer science": { text: "text-slate-600", hoverBg: "hover:bg-slate-100", border: "border-slate-600", bg: "bg-slate-50", badge: "bg-slate-600" },
    "Economics": { text: "text-amber-600", hoverBg: "hover:bg-amber-100", border: "border-amber-600", bg: "bg-amber-50", badge: "bg-amber-600" },
    "Engineering": { text: "text-orange-600", hoverBg: "hover:bg-orange-100", border: "border-orange-600", bg: "bg-orange-50", badge: "bg-orange-600" },
    "Environmental science": { text: "text-cyan-600", hoverBg: "hover:bg-cyan-100", border: "border-cyan-600", bg: "bg-cyan-50", badge: "bg-cyan-600" },
    "Geography": { text: "text-sky-600", hoverBg: "hover:bg-sky-100", border: "border-sky-600", bg: "bg-sky-50", badge: "bg-sky-600" },
    "Geology": { text: "text-stone-600", hoverBg: "hover:bg-stone-100", border: "border-stone-600", bg: "bg-stone-50", badge: "bg-stone-600" },
    "History": { text: "text-rose-600", hoverBg: "hover:bg-rose-100", border: "border-rose-600", bg: "bg-rose-50", badge: "bg-rose-600" },
    "Materials science": { text: "text-violet-600", hoverBg: "hover:bg-violet-100", border: "border-violet-600", bg: "bg-violet-50", badge: "bg-violet-600" },
    "Mathematics": { text: "text-fuchsia-600", hoverBg: "hover:bg-fuchsia-100", border: "border-fuchsia-600", bg: "bg-fuchsia-50", badge: "bg-fuchsia-600" },
    "Medicine": { text: "text-red-600", hoverBg: "hover:bg-red-100", border: "border-red-600", bg: "bg-red-50", badge: "bg-red-600" },
    "Philosophy": { text: "text-indigo-600", hoverBg: "hover:bg-indigo-100", border: "border-indigo-600", bg: "bg-indigo-50", badge: "bg-indigo-600" },
    "Physics": { text: "text-emerald-600", hoverBg: "hover:bg-emerald-100", border: "border-emerald-600", bg: "bg-emerald-50", badge: "bg-emerald-600" },
    "Political science": { text: "text-lime-600", hoverBg: "hover:bg-lime-100", border: "border-lime-600", bg: "bg-lime-50", badge: "bg-lime-600" },
    "Psychology": { text: "text-pink-600", hoverBg: "hover:bg-pink-100", border: "border-pink-600", bg: "bg-pink-50", badge: "bg-pink-600" },
    "Sociology": { text: "text-yellow-600", hoverBg: "hover:bg-yellow-100", border: "border-yellow-600", bg: "bg-yellow-50", badge: "bg-yellow-600" },
};
const defaultColors = { text: "text-gray-600", hoverBg: "hover:bg-gray-100", border: "border-gray-300", bg: "bg-white", badge: "bg-gray-600" };


// --- 学科选择器组件 ---
interface DisciplineSelectorProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    selectedDiscipline: DisciplineType;
    setSelectedDiscipline: (config: DisciplineType) => void;
}

export const GetDisciplineSelectRender = ({ selectedDiscipline }: { selectedDiscipline: DisciplineType }) => {
    const t = useTranslations('discipline_map');
    const Icon = selectedDiscipline ? iconMap[selectedDiscipline] : null;
    const colors = selectedDiscipline ? colorMap[selectedDiscipline] : defaultColors;
    return (
        <div className="flex items-center truncate">
            {Icon && <Icon className={`w-5 h-5 mr-3 transition-colors duration-200 ${colors?.text}`} />}
            <span className={`truncate ${selectedDiscipline ? 'text-gray-800' : 'text-gray-500'}`}>{t(selectedDiscipline) || "请选择一个学科"}</span>
        </div>
    );
}

const DisciplineSelector: React.FC<DisciplineSelectorProps> = ({
    open,
    onOpenChange,
    selectedDiscipline,
    setSelectedDiscipline,
}) => {
    // const [selectedDiscipline, setSelectedDiscipline] = useState<string | null>(null);
    const t = useTranslations('discipline_map');
    const handleSelect = (discipline: DisciplineType) => {
        setSelectedDiscipline(discipline);
        onOpenChange(false);
    };

    const TriggerButton = () => {
        const Icon = selectedDiscipline ? iconMap[selectedDiscipline] : null;
        const colors = selectedDiscipline ? colorMap[selectedDiscipline] : defaultColors;

        return (
            <button
                onClick={() => onOpenChange(true)}
                className="inline-flex items-center justify-between w-64 h-12 px-4 py-2 text-lg font-medium bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200"
            >
                <div className="flex items-center truncate">
                    {Icon && <Icon className={`w-5 h-5 mr-3 transition-colors duration-200 ${colors?.text}`} />}
                    <span className={`truncate ${selectedDiscipline ? 'text-gray-800' : 'text-gray-500'}`}>{selectedDiscipline || "请选择一个学科"}</span>
                </div>
                <ChevronDown className="w-5 h-5 ml-2 -mr-1 text-gray-400" />
            </button>
        );
    };

    return (

        <Dialog open={open} onOpenChange={onOpenChange} >
            {/* <DialogTrigger onClick={() => onOpenChange(true)}>
                <TriggerButton />
            </DialogTrigger> */}
            {/* <DialogContent className="w-full max-w-lg xl:max-w-lg" > */}
            <DialogContent className="w-full md:max-w-3xl" >
                <DialogHeader>
                    <DialogTitle>{t('discipline-selector')}</DialogTitle>
                    <DialogDescription>
                        {t('select-one')}
                    </DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 py-4">
                    {disciplineList.map((discipline) => {
                        const Icon = iconMap[discipline] || Code;
                        const colors = colorMap[discipline] || defaultColors;
                        const isSelected = selectedDiscipline === discipline;

                        const buttonClasses = `relative group flex flex-col items-center justify-center p-4 rounded-lg text-center h-28 transition-all duration-200 hover:shadow-lg hover:scale-105 overflow-hidden ${isSelected ? `${colors.border} border-2 shadow-xl scale-105` : 'border border-gray-200'
                            } ${colors.hoverBg}`;

                        return (
                            <button
                                key={discipline}
                                onClick={() => handleSelect(discipline)}
                                className={buttonClasses}
                            >
                                {/* (新增) 徽章角标 */}
                                <div className={`absolute top-0 left-0 w-4 h-4 ${colors.badge} transform -translate-x-1/2 -translate-y-1/2 rotate-45`}></div>

                                {/* (新增) 选中时的背景 */}
                                {isSelected && <div className={`absolute inset-0 ${colors.bg} opacity-50`}></div>}

                                <div className="relative z-10 flex flex-col items-center justify-center">
                                    <Icon className={`w-10 h-10 mb-2 transition-transform duration-200 group-hover:scale-110 ${colors.text}`} />
                                    <span className="text-sm font-semibold text-gray-800">{t(discipline)}</span>
                                </div>
                            </button>
                        );
                    })}
                    {/* 清除选择选项 */}
                    <button
                        onClick={() => handleSelect("All")}
                        className="group flex flex-col items-center justify-center p-4 border border-gray-200 rounded-lg text-center h-28 transition-all duration-200 hover:bg-red-50 hover:shadow-lg hover:scale-105 text-gray-600"
                    >
                        <XCircle className="w-10 h-10 mb-2 text-red-500 transition-transform duration-200 group-hover:scale-110" />
                        <span className="text-sm font-semibold">{t("clear")}</span>
                    </button>
                </div>
            </DialogContent>
        </Dialog>
    );
};


// --- 主应用组件 ---

export default DisciplineSelector