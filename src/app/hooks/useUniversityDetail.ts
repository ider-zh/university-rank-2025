
import { useState, useMemo, useEffect } from "react";
import { mockUniversities } from "~/data/mockData";
import type {
  UniversityRankQueryInput,
  UniversityRankQueryResult,
  PaginatedResponse,
} from "~/types/university";

import { api } from "~/trpc/react";

export const useUniversityDetail = (name: string, language: string) => {

  const { data, isLoading } = api.university.getUniversityV1.useQuery({
    name,
    language
  });


  return {
    data,
    isLoading
  };
};
