/**
 * Array and data processing utilities
 */

import { add } from "./mathUtils.js";
import { formatResult } from "./stringUtils.js";
import _ from "lodash";
import { processTemplate } from "./templateUtils.js";

/**
 * Calculate average of array
 */
export const calculateAverage = (numbers) => {
  if (numbers.length === 0) return 0;

  const cleanNumbers = _.compact(numbers);
  const sum = cleanNumbers.reduce((acc, num) => add(acc, num), 0);

  return sum / cleanNumbers.length;
};

/**
 * Process data and format result
 */
export const processData = (data) => {
  const avg = calculateAverage(data);
  return formatResult(avg);
};

/**
 * Create summary report
 */
export const createSummary = (data) => {
  const avg = calculateAverage(data);
  const roundedAvg = _.round(avg, 2);
  const formatted = processTemplate(`Average: ${roundedAvg}`, "summary");
  return formatted;
};
