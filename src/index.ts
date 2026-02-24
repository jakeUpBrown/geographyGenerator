import { csv } from "d3-fetch";
import fs from "fs";
import path from "path";

const getInputPath = (filename: string) => {
  return path.join(process.cwd(), "db/input", filename);
};
/**
 * Writes content to a file in the output directory
 * @param filename - The name of the file to create in the output directory
 * @param content - The content to write to the file
 * @returns Promise<void>
 */
async function writeOutputFile(filename: string, content: string) {
  try {
    const outputPath = path.join(process.cwd(), "db/output", filename);

    // Ensure output directory exists
    const outputDir = path.dirname(outputPath);
    await fs.promises.mkdir(outputDir, { recursive: true });

    await fs.promises.writeFile(outputPath, content, "utf-8");
  } catch (error) {
    throw new Error(
      `Failed to write output file '${filename}': ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
}

/**
 * Writes an array of strings (lines) to a CSV file in the output directory
 * @param filename - The name of the CSV file to create in the output directory
 * @param lines - Array of lines to write to the CSV file
 * @returns Promise<void>
 */
async function writeOutputCSV(filename: string, lines: string[]) {
  try {
    const content = lines.join("\n");
    await writeOutputFile(filename, content);
  } catch (error) {
    throw new Error(
      `Failed to write CSV file '${filename}': ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
}

function addLeadingZeros(str: string, targetLength: number) {
  return String(str).padStart(targetLength, "0");
}

const generateCountyMap = () => {
  // read in county-info.csv
  const countyInfoPath = getInputPath("/county-info.csv");
  console.log("countyInfoPath", countyInfoPath);
  csv("db/input/county-info.csv").then((counties: any) => {
    console.log("counties", counties);
    csv("db/input/county-centroids.csv").then((centroids: any) => {
      console.log("centroids", centroids);
      // for each

      const countyMap = centroids.reduce((prev: any, centroid: any) => {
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
        const countyInfo = counties.find((c: any) => c.fips === correctedFips);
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
      }, {});
      writeOutputFile("county-map.json", JSON.stringify(countyMap, null, 2));
    });
  });
};

const generateCountyNeighborList = () => {
    csv(getInputPath("/county-neighbors.csv")).then((countyNeighbors: any) => {
    const neighborMap: { [key: string]: string[] } = {};
    countyNeighbors.forEach((countyNeighborPair: any) => {
      const { countyFips, neighborFips } = countyNeighborPair;
      if (countyFips === neighborFips) return;
      if (!(countyFips in neighborMap)) {
        neighborMap[countyFips] = [neighborFips];
      } else {
        neighborMap[countyFips]!.push(neighborFips);
      }
    });
    writeOutputFile(
      "county-neighbors.json",
      JSON.stringify(neighborMap, null, 2)
    );
  });
};

const args = process.argv.slice(2);
const command = args[0];

const commands = {
  "county-map": generateCountyMap,
  "county-neighbors": generateCountyNeighborList,
  all: () => {
    console.log("Generating all data files...");
    generateCountyMap();
    generateCountyNeighborList();
  },
};

function showHelp() {
  console.log("Usage: npm run start <command>");
  console.log("");
  console.log("Available commands:");
  console.log("  county-map       Generate county map data");
  console.log("  county-neighbors Generate county neighbors data");
  console.log("  all              Generate all data files");
  console.log("  help             Show this help message");
}

if (!command || command === "help") {
  showHelp();
} else if (command in commands) {
  console.log(`Running: ${command}`);
  commands[command as keyof typeof commands]();
} else {
  console.error(`Unknown command: ${command}`);
  console.log("");
  showHelp();
  process.exit(1);
}
