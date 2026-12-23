import type { CampusOffice, OfficeCategory } from '../data/campusOffices';

export function filterOffices(
  offices: CampusOffice[],
  category: 'all' | OfficeCategory,
  rawQuery: string
): CampusOffice[] {
  const q = rawQuery.trim().toLowerCase();
  return offices.filter((office) => {
    if (category !== 'all' && office.category !== category) return false;
    if (!q) return true;
    const haystack = [
      office.name_zh,
      office.name_th,
      office.building,
      office.floor_room,
      ...office.tasks_zh,
      ...office.tasks_th,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function buildMapsUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
