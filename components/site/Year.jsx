"use client";

import { useEffect, useState } from "react";

// The current year. Pages can be built ahead of time, so the browser fills in
// the year it is for the visitor, starting from the year the page was built.
export default function Year({ initial }) {
  const [year, setYear] = useState(initial);
  useEffect(() => setYear(new Date().getFullYear()), []);
  return <span suppressHydrationWarning>{year}</span>;
}
