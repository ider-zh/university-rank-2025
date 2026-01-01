import type { UniversityRankQueryResult as University } from "~/types/university";
import React, { useState, useEffect, createContext, useContext, type ReactNode } from 'react';
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Star, X } from "lucide-react";
import { Button } from "~/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "~/components/ui/table";
import { cn } from "~/lib/utils";

interface CompareContextType {
    selectedUniversities: University[];
    toggleUniversity: (university: University) => void;
    clearSelection: () => void;
}


const CompareContext = createContext<CompareContextType | undefined>(undefined);

const CompareProvider = ({ children }: { children: ReactNode }) => {
    const [selectedUniversities, setSelectedUniversities] = useState<University[]>([]);

    const toggleUniversity = (university: University) => {
        setSelectedUniversities(prev => {
            const isSelected = prev.some(u => u.id === university.id);
            if (isSelected) {
                return prev.filter(u => u.id !== university.id);
            } else {
                if (prev.length < 4) {
                    return [...prev, university];
                }
                // NOTE: In a real app, you'd use a toast notification here.
                alert("最多只能选择4所大学进行比较。");
                return prev;
            }
        });
    };

    const clearSelection = () => {
        setSelectedUniversities([]);
    }

    return (
        <CompareContext.Provider value={{ selectedUniversities, toggleUniversity, clearSelection }}>
            {children}
        </CompareContext.Provider>
    );
};

const useCompare = () => {
    const context = useContext(CompareContext);
    if (context === undefined) {
        throw new Error('useCompare must be used within a CompareProvider');
    }
    return context;
};

export { CompareProvider, useCompare };