// The "Who it is for" route on every service page: one stage per service
// page, in the order of the homepage timeline. Each page lights its own stage
// and the others link out, so every page shows the same seven stages.
// Change the route here, not on the pages.
const stages = [
  {
    key: "reverse-engineering",
    name: "Reverse engineering",
    href: "/services/reverse-engineering",
  },
  { key: "design", name: "Design", href: "/services/solidworks-design" },
  { key: "dfm", name: "DFM review", href: "/services/dfm-consultancy" },
  {
    key: "drawings",
    name: "Drawings",
    href: "/services/construction-drawings",
  },
  {
    key: "rendering",
    name: "Rendering",
    href: "/services/photorealistic-rendering",
  },
  {
    key: "conversion",
    name: "File conversion",
    href: "/services/cad-file-conversion",
  },
  {
    key: "liaison",
    name: "Factory liaison",
    href: "/services/manufacturing-liaison-thailand-vietnam",
  },
];

// serviceRoute(key, clients) -> ProcessPath stages, with the stage for `key`
// lit (no link) and carrying the clients who usually arrive there.
export function serviceRoute(key, clients = []) {
  if (!stages.some((stage) => stage.key === key)) {
    throw new Error(`Unknown service route stage "${key}"`);
  }
  return stages.map(({ key: stageKey, name, href }) =>
    stageKey === key ? { name, current: true, clients } : { name, href },
  );
}
