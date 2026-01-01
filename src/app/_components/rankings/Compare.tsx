
import React from 'react';
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, X } from "lucide-react";
import { Button } from "~/components/ui/button";
import { useCompare } from "~/app/context/CompareContext";


// --- components/university-comparison-bar.tsx ---
function UniversityComparisonBar() {
    const { selectedUniversities, toggleUniversity, clearSelection } = useCompare();
    const onCompare = () => {
        if (selectedUniversities.length < 2) return;
        const ids = selectedUniversities.map(u => u.id).join(',');
        const url = `/compare?ids=${ids}`;
        window.open(url, '_blank');
    }
    return (
        <AnimatePresence>
            {selectedUniversities.length > 0 && (
                <motion.div
                    initial={{ y: 100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 100, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[90vw] max-w-4xl bg-card/80 backdrop-blur-lg border rounded-xl shadow-2xl p-4 z-50"
                >
                    <div className="flex items-center justify-between gap-4 flex-wrap">
                        <div className="flex items-center gap-3 flex-wrap">
                            <h3 className="text-sm font-semibold mr-2">对比列表:</h3>
                            {selectedUniversities.map(uni => (
                                <motion.div
                                    key={uni.id}
                                    layout
                                    initial={{ scale: 0.5, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    exit={{ scale: 0.5, opacity: 0 }}
                                    className="flex items-center gap-2 bg-secondary px-3 py-1.5 rounded-full text-sm"
                                >
                                    <img src={"https://seahz.knogen.com:10444/buckets/univ-rank" + uni.logo + "?width=62"} alt={uni.name} className="w-5 h-5 rounded-full" />
                                    <span>
                                        {uni.name.length > 8 ? uni.name.slice(0, 8) + "…" : uni.name}
                                    </span>
                                    <button onClick={() => toggleUniversity(uni)} className="text-muted-foreground hover:text-foreground">
                                        <X size={16} />
                                    </button>
                                </motion.div>
                            ))}
                            {selectedUniversities.length < 2 && (
                                <p className="text-sm text-muted-foreground">请至少选择2所大学进行比较。</p>
                            )}
                            {selectedUniversities.length >= 4 && (
                                <p className="text-sm text-amber-500">已达到最大选择数量。</p>
                            )}
                        </div>
                        <div className="flex items-center gap-2">
                            <Button variant="ghost" size="sm" onClick={clearSelection}>清空</Button>
                            <Button onClick={onCompare} disabled={selectedUniversities.length < 2}>
                                比较 ({selectedUniversities.length})
                                <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}



export {
    UniversityComparisonBar
}