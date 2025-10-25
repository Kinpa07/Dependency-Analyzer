/**
 * Template processing utilities
 */

import { createConfig } from "./mathUtils.js";
import { formatResult } from "./stringUtils.js";

/**
 * Process a template string
 */
export const processTemplate = (text, type) => `[${type.toUpperCase()}]: ${text}`;

/**
 * Apply math config to result
 */
export const applyMathFormat = (value) => {
  const config = createConfig(2);
  const formatted = formatResult(value);
  return `${formatted} (precision: ${config.precision})`;
};

/**
 * Simple template validation
 */
export const validateTemplate = (template) => template.length > 0;

export default processTemplate;
