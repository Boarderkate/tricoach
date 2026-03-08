import { useQuery } from '@tanstack/react-query';
import { athletesApi } from '../services/api/athletes';

function getWeekBounds(date: Date = new Date()): { start: string; end: string } {
  const d = new Date(date);
  const day = d.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;

  const monday = new Date(d);
  monday.setDate(d.getDate() + diffToMonday);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  return {
    start: monday.toISOString().split('T')[0],
    end: sunday.toISOString().split('T')[0],
  };
}

export function useWeekStats(athleteId: string, weekOffset: number = 0) {
  const now = new Date();
  now.setDate(now.getDate() + weekOffset * 7);
  const { start, end } = getWeekBounds(now);

  return useQuery({
    queryKey: ['week-stats', athleteId, start, end],
    queryFn: () => athletesApi.getAthleteWeekStats(athleteId, start, end),
    enabled: !!athleteId,
  });
}

export { getWeekBounds };
