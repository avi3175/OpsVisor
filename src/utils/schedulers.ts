import type { Process, SchedulingResult, SchedulingAlgorithm } from "../types/scheduling";

// ================= FCFS =================
const runFCFS = (processes: Process[]): SchedulingResult[] => {
  const sorted = [...processes].sort((a, b) => a.arrivalTime - b.arrivalTime);
  const results: SchedulingResult[] = [];
  let currentTime = 0;

  for (const p of sorted) {
    const startTime = Math.max(currentTime, p.arrivalTime);
    const completionTime = startTime + p.burstTime;
    results.push({
      id: p.id,
      startTime,
      completionTime,
      waitingTime: startTime - p.arrivalTime,
      turnaroundTime: completionTime - p.arrivalTime,
    });
    currentTime = completionTime;
  }
  return results;
};

// ================= SJF =================
const runSJF = (processes: Process[]): SchedulingResult[] => {
  const remaining = [...processes];
  const results: SchedulingResult[] = [];
  let currentTime = 0;

  while (remaining.length > 0) {
    const available = remaining.filter(p => p.arrivalTime <= currentTime);
    let nextProc: Process;

    if (available.length === 0) {
      nextProc = remaining.reduce((a, b) => (a.arrivalTime < b.arrivalTime ? a : b));
      currentTime = nextProc.arrivalTime;
    } else {
      nextProc = available.reduce((a, b) => (a.burstTime <= b.burstTime ? a : b));
    }

    const startTime = Math.max(currentTime, nextProc.arrivalTime);
    const completionTime = startTime + nextProc.burstTime;
    results.push({
      id: nextProc.id,
      startTime,
      completionTime,
      waitingTime: startTime - nextProc.arrivalTime,
      turnaroundTime: completionTime - nextProc.arrivalTime,
    });

    currentTime = completionTime;
    remaining.splice(remaining.findIndex(p => p.id === nextProc.id), 1);
  }

  return results;
};

// ================= Priority Non-Preemptive =================
const runPriorityNonPreemptive = (processes: Process[]): SchedulingResult[] => {
  const remaining = [...processes];
  const results: SchedulingResult[] = [];
  let currentTime = 0;

  while (remaining.length > 0) {
    const available = remaining.filter(p => p.arrivalTime <= currentTime);
    let nextProc: Process;

    if (available.length === 0) {
      nextProc = remaining.reduce((a, b) => (a.arrivalTime < b.arrivalTime ? a : b));
      currentTime = nextProc.arrivalTime;
    } else {
      nextProc = available.reduce((a, b) => (a.priority! <= b.priority! ? a : b));
    }

    const startTime = Math.max(currentTime, nextProc.arrivalTime);
    const completionTime = startTime + nextProc.burstTime;
    results.push({
      id: nextProc.id,
      startTime,
      completionTime,
      waitingTime: startTime - nextProc.arrivalTime,
      turnaroundTime: completionTime - nextProc.arrivalTime,
    });

    currentTime = completionTime;
    remaining.splice(remaining.findIndex(p => p.id === nextProc.id), 1);
  }

  return results;
};

// ================= Priority Preemptive =================
const runPriorityPreemptive = (processes: Process[]): SchedulingResult[] => {
  const procs = processes.map(p => ({ ...p, remainingTime: p.burstTime }));
  const results: SchedulingResult[] = [];
  let currentTime = 0;
  const ongoing: { [key: string]: SchedulingResult } = {};

  while (procs.some(p => p.remainingTime! > 0)) {
    const available = procs.filter(p => p.arrivalTime <= currentTime && p.remainingTime! > 0);
    if (available.length === 0) {
      currentTime++;
      continue;
    }

    const nextProc = available.reduce((a, b) => (a.priority! <= b.priority! ? a : b));

    if (!ongoing[nextProc.id]) {
      ongoing[nextProc.id] = { id: nextProc.id, startTime: currentTime, completionTime: 0, waitingTime: 0, turnaroundTime: 0 };
    }

    nextProc.remainingTime!--;
    currentTime++;

    if (nextProc.remainingTime === 0) {
      const res = ongoing[nextProc.id];
      res.completionTime = currentTime;
      res.turnaroundTime = res.completionTime - nextProc.arrivalTime;
      res.waitingTime = res.turnaroundTime - nextProc.burstTime;
      results.push(res);
      delete ongoing[nextProc.id];
    }
  }

  return results;
};






export const runRoundRobin = (processes: Process[], quantum: number): SchedulingResult[] => {
  const procs = processes.map(p => ({ ...p, remainingTime: p.burstTime }));
  const results: SchedulingResult[] = [];
  let currentTime = 0;

  const queue: Process[] = [];

  // Sort by arrival time
  const arrivals = [...procs].sort((a, b) => a.arrivalTime - b.arrivalTime);

  while (arrivals.length > 0 || queue.length > 0) {
    // Push all processes that have arrived by currentTime
    while (arrivals.length > 0 && arrivals[0].arrivalTime <= currentTime) {
      queue.push(arrivals.shift()!);
    }

    if (queue.length === 0) {
      // If nothing in queue, skip to next arrival
      currentTime = arrivals[0].arrivalTime;
      continue;
    }

    const currentProc = queue.shift()!;
    const startTime = currentTime;
    const execTime = Math.min(currentProc.remainingTime!, quantum);
    currentProc.remainingTime! -= execTime;
    currentTime += execTime;

    // Record execution chunk
    results.push({
      id: currentProc.id,
      startTime,
      completionTime: startTime + execTime,
      waitingTime: startTime - currentProc.arrivalTime,
      turnaroundTime: startTime + execTime - currentProc.arrivalTime,
    });

    // Add newly arrived processes to queue
    while (arrivals.length > 0 && arrivals[0].arrivalTime <= currentTime) {
      queue.push(arrivals.shift()!);
    }

    // If process not finished, push back to queue
    if (currentProc.remainingTime! > 0) {
      queue.push(currentProc);
    }
  }

  // Merge consecutive chunks of the same process
  const merged: SchedulingResult[] = [];
  for (const r of results) {
    const last = merged[merged.length - 1];
    if (last && last.id === r.id && last.completionTime === r.startTime) {
      // Merge with previous
      last.completionTime = r.completionTime;
      last.turnaroundTime = r.turnaroundTime;
      last.waitingTime = last.startTime - processes.find(p => p.id === r.id)!.arrivalTime;
    } else {
      merged.push({ ...r });
    }
  }

  return merged;
};





// ================= RUN HRRN =================
const runHRRN = (processes: Process[]): SchedulingResult[] => {
  const procs = [...processes];
  const resultsArr: SchedulingResult[] = [];
  let currentTime = 0;
  let remaining = [...procs];

  while (remaining.length > 0) {
    const available = remaining.filter((p) => p.arrivalTime <= currentTime);

    let nextProc: Process;
    if (available.length === 0) {
      nextProc = remaining.reduce((prev, curr) =>
        prev.arrivalTime < curr.arrivalTime ? prev : curr
      );
      currentTime = nextProc.arrivalTime;
    } else {
      // Calculate response ratio for available processes
      let highestRR = -1;
      nextProc = available[0];
      available.forEach((p) => {
        const waitingTime = currentTime - p.arrivalTime;
        const responseRatio = (waitingTime + p.burstTime) / p.burstTime;
        if (responseRatio > highestRR) {
          highestRR = responseRatio;
          nextProc = p;
        }
      });
    }

    const startTime = Math.max(currentTime, nextProc.arrivalTime);
    const completionTime = startTime + nextProc.burstTime;
    const turnaroundTime = completionTime - nextProc.arrivalTime;
    const waitingTime = startTime - nextProc.arrivalTime;

    resultsArr.push({
      id: nextProc.id,
      startTime,
      completionTime,
      waitingTime,
      turnaroundTime,
    });

    currentTime = completionTime;

    const index = remaining.findIndex((p) => p.id === nextProc.id);
    remaining.splice(index, 1);
  }

  return resultsArr;
};














// ================= MAIN RUN SCHEDULING =================
export const runScheduling = (
  processes: Process[],
  algorithm: SchedulingAlgorithm,
  quantum?: number
): SchedulingResult[] => {
  switch (algorithm) {
    case "FCFS":
      return runFCFS(processes);
    case "SJF":
      return runSJF(processes);
    case "PRIORITY_NON_PREEMPTIVE":
      return runPriorityNonPreemptive(processes);
    case "PRIORITY_PREEMPTIVE":
      return runPriorityPreemptive(processes);
    case "ROUND_ROBIN":
      return quantum ? runRoundRobin(processes, quantum) : [];
    case "HRRN":
      return runHRRN(processes);
    default:
      return [];
  }
};