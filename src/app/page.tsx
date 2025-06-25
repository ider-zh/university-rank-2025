'use client'
import React, { useState } from "react";
import { FilterDialog } from "./_components/FilterDialog";
import { ConfigureDialog } from "./_components/ConfigureDialog";
import { useUniversityRank } from "./hooks/useUniversityRank";
import { Controls } from "./_components/rankings/Controls";
import { RankingsTable } from "./_components/rankings/RankingsTable";
import { PaginationControls } from "./_components/rankings/PaginationControls";
import { useTranslations } from 'next-intl';
const Index = () => {
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [isConfigureOpen, setIsConfigureOpen] = useState(false);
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
                    onReset={handleReset}
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                    filterOptions={filterOptions}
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
            </div>
        </div>
    );
};

export default Index;
