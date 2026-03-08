import { useState } from "react";
import type { Process, SchedulingAlgorithm, SchedulingResult } from "../types/scheduling";
import { runScheduling } from "../utils/schedulers";

const SchedulingPage = () => {
  // ================= STATE =================
  const [processes, setProcesses] = useState<Process[]>([]);
  const [arrivalTime, setArrivalTime] = useState<number>(0);
  const [burstTime, setBurstTime] = useState<number>(0);
  const [priority, setPriority] = useState<number>(1);
  const [algorithm, setAlgorithm] = useState<SchedulingAlgorithm>("FCFS");
  const [quantum, setQuantum] = useState<number>(1);

  const [results, setResults] = useState<SchedulingResult[]>([]);
  const [avgWaitingTime, setAvgWaitingTime] = useState<number>(0);
  const [avgTurnaroundTime, setAvgTurnaroundTime] = useState<number>(0);

  // ================= ADD PROCESS =================
  const addProcess = () => {
    if (burstTime <= 0) return;

    const newProcess: Process = {
      id: `P${processes.length + 1}`,
      arrivalTime,
      burstTime,
      priority: algorithm.includes("PRIORITY") ? priority : undefined,
    };

    setProcesses([...processes, newProcess]);
    setArrivalTime(0);
    setBurstTime(0);
    setPriority(1);
  };

  // ================= DELETE PROCESS =================
  const deleteProcess = (id: string) =>
    setProcesses(processes.filter((p) => p.id !== id));

  // ================= CLEAR ALL =================
  const clearAll = () => {
    setProcesses([]);
    setResults([]);
    setAvgWaitingTime(0);
    setAvgTurnaroundTime(0);
  };

  // ================= RUN SIMULATION =================
  const runSimulation = () => {
    if (processes.length === 0) return;

    const res =
      algorithm === "ROUND_ROBIN"
        ? runScheduling(processes, algorithm, quantum)
        : runScheduling(processes, algorithm);

    setResults(res);

    const totalWaiting = res.reduce((sum, r) => sum + r.waitingTime, 0);
    const totalTurnaround = res.reduce((sum, r) => sum + r.turnaroundTime, 0);

    setAvgWaitingTime(totalWaiting / res.length);
    setAvgTurnaroundTime(totalTurnaround / res.length);
  };

  // ================= UI =================
  return (
    <div className="min-h-screen bg-gray-900 text-white p-6">
      <h1 className="text-3xl font-bold mb-6">Scheduling Simulator</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ================= THEORY ================= */}
        <div className="bg-gray-800 p-6 rounded-xl">
          <h2 className="text-xl font-semibold mb-4">Theory</h2>

          {algorithm === "FCFS" && (
            <>
              <p className="font-medium mb-2">First Come First Serve (FCFS)</p>
              <p className="text-gray-300 text-sm">
                Executes processes in order of arrival. Non-preemptive scheduling.
              </p>
            </>
          )}
          {algorithm === "SJF" && (
            <>
              <p className="font-medium mb-2">Shortest Job First (SJF)</p>
              <p className="text-gray-300 text-sm">
                Selects process with smallest burst time among arrived processes. Non-preemptive.
              </p>
            </>
          )}
          {algorithm === "PRIORITY_NON_PREEMPTIVE" && (
            <>
              <p className="font-medium mb-2">Priority Scheduling (Non-Preemptive)</p>
              <p className="text-gray-300 text-sm">
                Executes the process with the highest priority (lower number = higher priority). Non-preemptive.
              </p>
            </>
          )}
          {algorithm === "PRIORITY_PREEMPTIVE" && (
            <>
              <p className="font-medium mb-2">Priority Scheduling (Preemptive)</p>
              <p className="text-gray-300 text-sm">
                Executes the process with the highest priority (lower number = higher priority). Preemptive.
              </p>
            </>
          )}
          {algorithm === "ROUND_ROBIN" && (
            <>
              <p className="font-medium mb-2">Round Robin (RR)</p>
              <p className="text-gray-300 text-sm">
                Each process executes for a fixed time quantum. Preemptive and cyclic.
              </p>
            </>
          )}
          {algorithm === "HRRN" && (
            <>
              <p className="font-medium mb-2">Highest Response Ratio Next (HRRN)</p>
              <p className="text-gray-300 text-sm">
                Non-preemptive scheduling that selects the process with the highest response ratio:
                Response Ratio = (Waiting Time + Burst Time) / Burst Time.
              </p>
            </>
          )}
        </div>

        {/* ================= INPUT PANEL ================= */}
        <div className="bg-gray-800 p-6 rounded-xl">
          <h2 className="text-xl font-semibold mb-4">Input Panel</h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-300 mb-1 block">
                Arrival Time (when process enters ready queue)
              </label>
              <input
                type="number"
                min={0}
                value={arrivalTime}
                onChange={(e) => setArrivalTime(Number(e.target.value))}
                placeholder="Enter Arrival Time"
                className="w-full p-2 rounded bg-gray-700"
              />
            </div>

            <div>
              <label className="text-sm text-gray-300 mb-1 block">
                Burst Time (CPU execution time required)
              </label>
              <input
                type="number"
                min={1}
                value={burstTime}
                onChange={(e) => setBurstTime(Number(e.target.value))}
                placeholder="Enter Burst Time"
                className="w-full p-2 rounded bg-gray-700"
              />
            </div>

            {algorithm.includes("PRIORITY") && (
              <div>
                <label className="text-sm text-gray-300 mb-1 block">
                  Priority (Lower number = higher priority)
                </label>
                <input
                  type="number"
                  min={1}
                  value={priority}
                  onChange={(e) => setPriority(Number(e.target.value))}
                  placeholder="Enter Priority"
                  className="w-full p-2 rounded bg-gray-700"
                />
              </div>
            )}

            {algorithm === "ROUND_ROBIN" && (
              <div>
                <label className="text-sm text-gray-300 mb-1 block">
                  Time Quantum (for Round Robin)
                </label>
                <input
                  type="number"
                  min={1}
                  value={quantum}
                  onChange={(e) => setQuantum(Number(e.target.value))}
                  placeholder="Enter Time Quantum"
                  className="w-full p-2 rounded bg-gray-700"
                />
              </div>
            )}

            <select
              value={algorithm}
              onChange={(e) =>
                setAlgorithm(e.target.value as SchedulingAlgorithm)
              }
              className="w-full p-2 rounded bg-gray-700"
            >
              <option value="FCFS">FCFS</option>
              <option value="SJF">SJF</option>
              <option value="PRIORITY_NON_PREEMPTIVE">Priority Non-Preemptive</option>
              <option value="PRIORITY_PREEMPTIVE">Priority Preemptive</option>
              <option value="ROUND_ROBIN">Round Robin</option>
              <option value="HRRN">HRRN</option>
            </select>

            <button
              onClick={addProcess}
              className="border-blue-600 border-2  w-full py-2 rounded hover:bg-blue-800"
            >
              Add Process
            </button>
            <button
              onClick={runSimulation}
              disabled={processes.length === 0}
              className={`w-full py-2 rounded ${
                processes.length === 0
                  ? "border-blue-600 border-2 cursor-not-allowed"
                  : "border-blue-800 border-2 hover:bg-blue-800"
              }`}
            >
              Run Simulation
            </button>
            <button
              onClick={clearAll}
              className="border-2 border-rose-900 w-full py-2 rounded hover:bg-rose-900"
            >
              Clear All
            </button>

            {/* ================= PROCESS TABLE ================= */}
            {processes.length > 0 && (
              <table className="w-full text-sm mt-4">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Arrival</th>
                    <th>Burst</th>
                    <th>Priority</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {processes.map((p) => (
                    <tr key={p.id} className="text-center">
                      <td>{p.id}</td>
                      <td>{p.arrivalTime}</td>
                      <td>{p.burstTime}</td>
                      <td>{p.priority ?? "-"}</td>
                      <td className="text-center">
                        <button
                          onClick={() => deleteProcess(p.id)}
                          className="border-rose-900 border-2 px-2 py-1 rounded text-xs"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* ================= VISUALIZATION ================= */}
        <div className="bg-gray-800 p-6 rounded-xl">
          <h2 className="text-xl font-semibold mb-4">Visualization (Gantt Chart)</h2>
          {results.length === 0 ? (
            <p className="text-gray-400">Run simulation to see visualization.</p>
          ) : (
            <div className="overflow-x-auto">
              <div className="flex space-x-2">
                {results.map((r, idx) => (
                  <div key={idx} className="flex flex-col items-center">
                    <div className="text-sm mb-1">{r.id}</div>
                    <div
                      className="border-blue-500 border-2 h-8 flex items-center mt-3 justify-center text-white text-sm"
                      style={{
                        width: `${(r.completionTime - r.startTime) * 25}px`,
                        minWidth: "80px",
                      }}
                    >
                      {r.startTime} - {r.completionTime}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 text-sm">
                <p>Avg Waiting Time: {avgWaitingTime.toFixed(2)}</p>
                <p>Avg Turnaround Time: {avgTurnaroundTime.toFixed(2)}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SchedulingPage;