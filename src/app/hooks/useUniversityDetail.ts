
import { api } from "~/trpc/react";

export const useUniversityDetail = (id: string, language: string) => {

  const { data, isLoading } = api.university.getUniversityV1.useQuery({
    id,
    language
  });


  return {
    data,
    isLoading
  };
};
