
import { useState, useMemo, useEffect, useTransition, use } from "react";
import type {
  FilterOptions, WeightConfig, DisciplineType
} from "~/types/university";

// import { useLocation } from "../hooks/useLocation"

import { useLocale, } from 'next-intl';

import { api } from "~/trpc/react";
const initialWeightConfig: WeightConfig[] = [
  { parameter: "Reputation", value: 25, weight: 25, enabled: true, key: "reputation" },
  { parameter: "Academic Performance", value: 50, weight: 50, enabled: true, key: "academic" },
  { parameter: "Funding", value: 10, weight: 10, enabled: true, key: "funding" },
  { parameter: "Faculty", value: 5, weight: 5, enabled: true, key: "faculty" },
  { parameter: "Alumni", value: 10, weight: 10, enabled: true, key: "alumni" }
];

const itemsPerPage = 20;

export const useUniversityRank = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");

  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    region: 'global',
    selectedCountries: [],
    selectedContinents: []
  });
  const [weightConfig, setWeightConfig] = useState<WeightConfig[]>(initialWeightConfig);


  const [discipline, setDiscipline] = useState<DisciplineType>("All");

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

  const { data, isLoading } = api.university.getRankListV2.useQuery({
    page: currentPage,
    limit: 20,
    weight: formattedWeights,
    language,
    region: filterOptions.region,
    continents: filterOptions.selectedContinents,
    countries: filterOptions.selectedCountries,
    searchTerm,
    discipline,
  });

  const { data: data2, isLoading: isLoading2 } = api.university.getRankListV2.useQuery({
    page: currentPage,
    limit: 20,
    weight: formattedWeights,
    language,
    region: filterOptions.region,
    continents: filterOptions.selectedContinents,
    countries: filterOptions.selectedCountries,
    searchTerm,
    discipline,
  });
  console.log("useUniversityRank data1:", data);
  console.log("useUniversityRank data2:", data2);

  const currentUniversities = data?.list ?? [];
  const totalPages = data?.pagination?.totalPages ?? 0;
  const totalItems = data?.pagination?.totalItems ?? 0;

  useEffect(() => {
    // 当 currentUniversities 变化时，打印当前的大学列表
    setCurrentPage(1); // 重置到第一页
  }, [discipline, filterOptions, searchTerm]);

  useEffect(() => {
    console.log(currentUniversities)
  }, [searchTerm]);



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
    setDiscipline("All");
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
    setDiscipline,
    setWeightConfig,
    handleReset,
    goToPage,
    filterOptions,
    discipline,
  };
};
