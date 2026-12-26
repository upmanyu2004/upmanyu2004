// Only illustrative data lives here. No supplier records or pricing are used.
export const titles = [
  "Glassware",
  "Microscopy",
  "Chemicals",
  "Plasticware",
  "Lab Equipment",
  "Liquid Handling",
];
export const brands = ["Demo Lab A", "Demo Lab B", "Demo Lab C"];
const samples = [
  ["Conical flask", "Graduated beaker", "Measuring cylinder", "Reagent bottle"],
  [
    "Teaching microscope",
    "Stereo microscope",
    "Slide viewer",
    "Digital microscope",
  ],
  [
    "Classroom indicator set",
    "Calibration solution",
    "Colour test kit",
    "Buffer set",
  ],
  ["Sample vial", "Wash bottle", "Storage jar", "Test tube stand"],
  ["Bench centrifuge", "Laboratory stirrer", "Digital balance", "Water bath"],
  ["Variable pipette", "Pipette stand", "Tip box", "Transfer pipette"],
];
export const catalogue = Array.from({ length: 24 }, (_, i) => {
  const category = i % titles.length;
  const variant = Math.floor(i / titles.length);
  const code = "DEMO-" + String(i + 1).padStart(3, "0");
  return {
    code,
    name: samples[category][variant],
    category,
    brand: (category + variant) % brands.length,
  };
});
export const byCode = new Map(catalogue.map((p) => [p.code, p]));
export const defaultFilters = {
  q: "",
  cat: -1,
  brand: -1,
  sort: "relevance",
  scope: "",
  page: 0,
};
export function searchCatalogue(filters, pageSize) {
  const { cat, brand, sort, scope, q, page } = {
    ...defaultFilters,
    ...filters,
  };
  const tokens = q.toLowerCase().trim().split(/\s+/);
  const rows = catalogue.filter((p) => {
    if ((cat >= 0 && cat !== p.category) || (brand >= 0 && brand !== p.brand))
      return false;
    if (scope === "schools" && ![0, 1, 3, 5].includes(p.category)) return false;
    if (scope === "industry" && ![2, 4, 5].includes(p.category)) return false;
    const text = [p.code, p.name, titles[p.category], brands[p.brand]]
      .join(" ")
      .toLowerCase();
    return tokens.every((word) => text.includes(word));
  });
  if (sort === "name") rows.sort((a, b) => a.name.localeCompare(b.name));
  return {
    count: rows.length,
    items: rows.slice(page * pageSize, (page + 1) * pageSize),
  };
}

// The same browser stands in for both buyer and seller in this walkthrough.
const allowed = {
  Submitted: ["Quoted", "Withdrawn"],
  Quoted: ["Approved", "Withdrawn"],
  Approved: ["Processing"],
  Processing: ["Dispatched"],
  Dispatched: ["Delivered"],
};
export function advance(order, stage, total) {
  if (!allowed[order.stage]?.includes(stage))
    throw Error("This action is unavailable for the current order.");
  if (stage === "Quoted" && (!Number.isFinite(total) || total <= 0))
    throw Error("Enter a positive sample total.");
  return {
    ...order,
    stage,
    total: stage === "Quoted" ? total : order.total,
    updated: Date.now(),
  };
}
