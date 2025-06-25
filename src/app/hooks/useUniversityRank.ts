
import { useState, useMemo, useEffect, useTransition } from "react";
import { mockUniversities } from "~/data/mockData";
import type {
  UniversityRankQueryInput,
  UniversityRankQueryResult,
  PaginatedResponse,
  FilterOptions, WeightConfig
} from "~/types/university";

// import { useLocation } from "../hooks/useLocation"

import { useLocale, } from 'next-intl';

import { api } from "~/trpc/react";
const initialWeightConfig: WeightConfig[] = [
  { parameter: "Reputation", value: 40, weight: 40, enabled: true, key: "reputation" },
  { parameter: "Academic Performance", value: 10, weight: 10, enabled: true, key: "academic" },
  { parameter: "Endowment", value: 20, weight: 20, enabled: true, key: "endowment" },
  { parameter: "Faculty", value: 20, weight: 20, enabled: true, key: "faculty" },
  { parameter: "Alumni", value: 10, weight: 10, enabled: true, key: "alumni" }
];

const itemsPerPage = 20;

export const useUniversityRank = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    region: 'global',
    selectedCountries: [],
    selectedContinents: []
  });
  const [weightConfig, setWeightConfig] = useState<WeightConfig[]>(initialWeightConfig);

  // 使用 useMemo 可以避免在每次重新渲染时都进行不必要的计算
  const formattedWeights = useMemo(() => {

    // 1. 计算所有启用项的总权重
    const totalEnabledWeight = weightConfig
      .filter(item => item.enabled) // 只筛选出启用的项
      .reduce((sum, item) => sum + item.weight, 0);

    // 如果总权重为0，返回一个空对象以避免除以零的错误
    if (totalEnabledWeight === 0) {
      return {};
    }


    // 2. 使用 reduce 将数组转换为目标对象
    return weightConfig.reduce((acc, item) => {
      // 如果当前项未启用，则直接跳过
      if (!item.enabled) {
        return acc;
      }

      acc[item["key"]] = item.weight / totalEnabledWeight;

      return acc;
    }, {} as Record<string, number>); // 初始化一个空对象，并指定类型

  }, [weightConfig]);

  const language = useLocale();
  const { data, isLoading } = api.university.getRankListV1.useQuery({
    page: currentPage,
    limit: 20,
    weight: formattedWeights,
    language,
    region: filterOptions.region,
    continents: filterOptions.selectedContinents,
    countries: filterOptions.selectedCountries,
    searchTerm,
  });

  const currentUniversities = data?.list ?? [];
  const totalPages = data?.pagination?.totalPages ?? 0;
  const totalItems = data?.pagination?.totalItems ?? 0;

  useEffect(() => {
    console.log(currentUniversities)
  }, [searchTerm]);


  // const filteredUniversities = useMemo(() => {
  //   let filtered = [...mockUniversities];

  //   if (debouncedSearchTerm) {
  //     filtered = filtered.filter(uni =>
  //       uni.name.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
  //     );
  //   }

  //   if (filterOptions.region === 'regions' && filterOptions.selectedCountries.length > 0) {
  //     filtered = filtered.filter(uni => filterOptions.selectedCountries.includes(uni.country));
  //   } else if (filterOptions.region === 'continent' && filterOptions.selectedContinents.length > 0) {
  //     filtered = filtered.filter(uni => filterOptions.selectedContinents.includes(uni.continent));
  //   }

  //   const totalWeight = weightConfig.filter(w => w.enabled).reduce((sum, w) => sum + w.weight, 0);

  //   return filtered.map(uni => {
  //     let weightedScore = 0;
  //     weightConfig.forEach(config => {
  //       if (config.enabled) {
  //         const scoreField = parameterKeyMap[config.parameter];
  //         const score = typeof uni[scoreField] === 'number' ? uni[scoreField] as number : 0;
  //         weightedScore += (score * config.weight) / 100;
  //       }
  //     });

  //     return {
  //       ...uni,
  //       overallScore: totalWeight > 0 ? (weightedScore / totalWeight) * 100 : 0
  //     };
  //   }).sort((a, b) => b.overallScore - a.overallScore);
  // }, [filterOptions, weightConfig, debouncedSearchTerm]);

  // useEffect(() => {
  //   setIsLoading(true);
  //   const timer = setTimeout(() => {
  //     setIsLoading(false);
  //   }, 500);
  //   return () => clearTimeout(timer);
  // }, [filteredUniversities]);

  const startIndex = (currentPage - 1) * itemsPerPage;

  const handleReset = () => {
    setFilterOptions({
      region: 'global',
      selectedCountries: [],
      selectedContinents: []
    });
    setWeightConfig(initialWeightConfig);
    setCurrentPage(1);
    setSearchTerm("");
  };

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  return {
    isLoading,
    currentUniversities,
    searchTerm,
    weightConfig,
    currentPage,
    totalPages,
    totalItems,
    itemsPerPage,
    startIndex,
    setSearchTerm,
    setFilterOptions,
    setWeightConfig,
    handleReset,
    goToPage,
    filterOptions,
  };
};
