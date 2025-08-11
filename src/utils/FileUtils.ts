import * as fs from "fs";
import * as path from "path";

export const getInputPath = (filename: string) => {
  return path.join(process.cwd(), "input", filename);
};
/**
 * Writes content to a file in the output directory
 * @param filename - The name of the file to create in the output directory
 * @param content - The content to write to the file
 * @returns Promise<void>
 */
export async function writeOutputFile(
  filename: string,
  content: string
): Promise<void> {
  try {
    const outputPath = path.join(process.cwd(), "output", filename);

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
export async function writeOutputCSV(
  filename: string,
  lines: string[]
): Promise<void> {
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
