import { csv } from "d3-fetch";
import { getInputPath, writeOutputFile } from "../utils/FileUtils";

function addLeadingZeros(str: string, targetLength: number) {
  return String(str).padStart(targetLength, "0");
}

export const generateCountyMap = () => {
  // read in county-info.csv
  csv(getInputPath("/county-info.csv")).then((counties: any) => {
    csv(getInputPath("/county-centroids.csv")).then((centroids: any) => {
      // for each

      const countyMap = centroids.reduce(
        (prev: { [key: string]: any }, centroid: any) => {
          const { fips, latitude, longitude, county: name, state } = centroid;
          const correctedFips = addLeadingZeros(fips, 5);
          const mergedCounty = {
            fips: correctedFips,
            name,
            state,
            coordinates: {
              lat: Number(latitude),
              lon: Number(longitude),
            },
          };
          // find county info
          const countyInfo = counties.find(
            (c: any) => c.fips === correctedFips
          );
          let population = -1;
          let area = -1;
          if (!countyInfo) {
            console.log("county info not found for fips", correctedFips);
          } else {
            population = Number(countyInfo.population);
            area = Number(countyInfo.area);
          }
          return {
            ...prev,
            [correctedFips]: {
              ...mergedCounty,
              population,
              area,
            },
          };
        },
        {} as { [key: string]: any }
      );
      writeOutputFile("county-map.json", JSON.stringify(countyMap, null, 2));
    });
  });
};

export const generateCountyNeighborList = () => {
  csv(getInputPath("/county-neighbors.csv")).then((countyNeighbors: any) => {
    const neighborMap: { [key: string]: string[] } = {};
    countyNeighbors.forEach((countyNeighborPair: any) => {
      const { countyFips, neighborFips } = countyNeighborPair;
      if (countyFips === neighborFips) return;
      if (!(countyFips in neighborMap)) {
        neighborMap[countyFips] = [neighborFips];
      } else {
        neighborMap[countyFips].push(neighborFips);
      }
    });
    writeOutputFile(
      "county-neighbors.json",
      JSON.stringify(neighborMap, null, 2)
    );
  });
};
