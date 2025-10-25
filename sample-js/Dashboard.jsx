/**
 * Example React component using the utils
 */

import React from "react";
import { calculateAverage } from "./arrayUtils.js";
import { processTemplate } from "./templateUtils.js";

export default function Dashboard({ data }) {
  const avg = calculateAverage(data);
  const summary = processTemplate(`Average: ${avg}`, "dashboard");

  return (
    <div className="dashboard">
      <h2>Dashboard Summary</h2>
      <p>{summary}</p>
    </div>
  );
}
