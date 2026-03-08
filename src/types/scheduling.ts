export interface Process {
  id: string;
  arrivalTime: number;
  burstTime: number;
  priority?: number;
  remainingTime?: number; // For preemptive algorithms like RR and Priority Preemptive
}

export interface SchedulingResult {
  id: string;
  startTime: number;
  completionTime: number;
  waitingTime: number;
  turnaroundTime: number;
}

export type SchedulingAlgorithm =
  | "FCFS"
  | "SJF"
  | "ROUND_ROBIN"
  | "PRIORITY_NON_PREEMPTIVE"
  | "PRIORITY_PREEMPTIVE"
  | "HRRN"; // <-- Added HRRN