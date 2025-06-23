
import type { UniversityRankQueryResult } from "~/types/university";


// ESM
import { faker } from '@faker-js/faker';

function generateUniversity(): UniversityRankQueryResult {
  return {
    id: faker.number.int({ min: 1, max: 1000 }).toString(),
    logo: faker.image.url(),
    name: `${faker.company.name()} University`,
    country: faker.location.country(),
    alpha2: faker.location.countryCode('alpha-2'),
    continent: faker.location.continent(),
    rank: faker.number.int({ min: 1, max: 1000 }),
    score: faker.number.float({ min: 0, max: 100, }),
  };
}
export const mockUniversities: UniversityRankQueryResult[] = faker.helpers.multiple(generateUniversity, {
  count: 500,
});


export const hotRegionCountries = [
  "United States",
  "United Kingdom",
  "Canada",
  "Australia",
  "Germany",
  "France",
  "Netherlands",
  "Switzerland"
];

export const continents = [
  "North America",
  "Europe",
  "Asia",
  "South America",
  "Africa",
  "Oceania"
];
