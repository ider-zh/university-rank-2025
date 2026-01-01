import { api } from "~/trpc/react";

export const useUniversityCompare = (ids: string[], language: string) => {

  const { data, isLoading } = api.university.getUniversityCompareV1.useQuery({
    ids,
    language
  });


  return {
    data,
    isLoading
  };
};
