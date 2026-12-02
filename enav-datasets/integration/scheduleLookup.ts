import type { Trip, StopTime, DataStatus } from "./types";

export interface ScheduleResult {
  status: DataStatus;
  trips: Trip[];
  stopTimes: StopTime[];
}

export function lookupSchedule(_routeId: string, _serviceDate: string): ScheduleResult {
  return { status: "schedule_unavailable", trips: [], stopTimes: [] };
}