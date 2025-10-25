/**
 * Basic math utilities
 */

import { v4 as uuidv4 } from "uuid";

/**
 * Add two numbers
 */
export const add = (a, b) => a + b;

/**
 * Create math configuration
 */
export const createConfig = (precision = 2) => {
  const id = uuidv4(); // Generate unique ID for config

  return {
    id,
    precision,
    roundingMode: "nearest",
  };
};

const defaultConfig = createConfig();
export default defaultConfig;
