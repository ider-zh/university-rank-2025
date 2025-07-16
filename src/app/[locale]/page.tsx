'use client'
import React, { useState } from "react";
import { FilterDialog } from "~/app/_components/FilterDialog";
import { ConfigureDialog } from "~/app/_components/ConfigureDialog";
import { useUniversityRank } from "~/app/hooks/useUniversityRank";
import { Controls } from "~/app/_components/rankings/Controls";
import { RankingsTable } from "~/app/_components/rankings/RankingsTable";
import { PaginationControls } from "~/app/_components/rankings/PaginationControls";
import { useTranslations } from 'next-intl';
import DisciplineDialog from "../_components/rankings/DisciplineDialog";
const Index = () => {
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [isConfigureOpen, setIsConfigureOpen] = useState(false);
    const [isDisplineOpen, setIsDisplineOpen] = useState(false);
    const t = useTranslations('HomePage');
    const {
        isLoading,
        currentUniversities,
        searchTerm,
        weightConfig,
        currentPage,
        totalPages,
        totalItems,
        itemsPerPage,
        startIndex,
        filterOptions,
        setDiscipline,
        discipline,
        setSearchTerm,
        setFilterOptions,
        setWeightConfig,
        handleReset,
        goToPage,
    } = useUniversityRank();

    return (
        <div className="min-h-screen bg-background p-6 animate-fade-in">

            <div className="max-w-7xl mx-auto">
                <div className="mb-8">
                    {/* <h1 className="text-4xl font-bold mb-2 text-primary font-serif">World University Rankings</h1>
                    <p className="text-xl text-muted-foreground">
                        Discover the world's top universities ranked by academic excellence
                    </p> */}
                </div>

                <Controls
                    onConfigureOpen={() => setIsConfigureOpen(true)}
                    onFilterOpen={() => setIsFilterOpen(true)}
                    onDisplineOpen={() => setIsDisplineOpen(true)}
                    onReset={handleReset}
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                    filterOptions={filterOptions}
                    discipline={discipline}
                />

                <RankingsTable
                    universities={currentUniversities}
                    isLoading={isLoading}
                    startIndex={startIndex}
                />

                {totalPages > 0 && (
                    <PaginationControls
                        currentPage={currentPage}
                        totalPages={totalPages}
                        totalItems={totalItems}
                        itemsPerPage={itemsPerPage}
                        startIndex={startIndex}
                        onPageChange={goToPage}
                    />
                )}

                <FilterDialog
                    open={isFilterOpen}
                    onOpenChange={setIsFilterOpen}
                    onFilterChange={setFilterOptions}
                    filterOptions={filterOptions}
                />

                <ConfigureDialog
                    open={isConfigureOpen}
                    onOpenChange={setIsConfigureOpen}
                    weightConfig={weightConfig}
                    onWeightChange={setWeightConfig}
                />

                <DisciplineDialog
                    open={isDisplineOpen}
                    onOpenChange={setIsDisplineOpen}
                    selectedDiscipline={discipline}
                    setSelectedDiscipline={setDiscipline}
                />
            </div>
        </div>
    );
};

export default Index;
