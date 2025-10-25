/**
 * String formatting utilities
 */

import { add } from "./mathUtils.js";
import { processTemplate } from "./templateUtils.js";

export const DEFAULT_FORMAT = "Result: {value}";

/**
 * Format a number result
 */
export const formatResult = (value) => `Result: ${value}`;

/**
 * Calculate and format
 */
export const calculateAndFormat = (a, b) => {
  const sum = add(a, b);
  return formatResult(sum);
};

/**
 * Process message with template
 */
export const processMessage = (message) => {
  return processTemplate(message, "greeting");
};
