/**
 * Statistics and reporting utilities
 */

import { add } from "./mathUtils.js";
import { formatResult } from "./stringUtils.js";
import { processTemplate } from "./templateUtils.js";
import { calculateAverage } from "./arrayUtils.js";

/**
 * Generate comprehensive report
 */
export const generateReport = (numbers) => {
  const sum = numbers.reduce((acc, num) => add(acc, num), 0);
  const avg = calculateAverage(numbers);
  const formatted = formatResult(sum);
  return processTemplate(`Sum: ${sum}, Average: ${avg}, Formatted: ${formatted}`, "report");
};

/**
 * Calculate statistics
 */
export const calculateStats = (data) => {
  const sum = data.reduce((acc, num) => add(acc, num), 0);
  const average = calculateAverage(data);
  return { sum, average, count: data.length };
};

export default generateReport;
