import { useState } from "react";

interface Step {
  page: number;
  frames: (number | null)[];
  hit: boolean;
}

const PagingPage = () => {
  const [referenceString, setReferenceString] = useState("7 0 1 2 0 3 0 4");
  const [frameCount, setFrameCount] = useState(3);
  const [algorithm, setAlgorithm] = useState("FIFO");

  const [results, setResults] = useState<Step[]>([]);
  const [faults, setFaults] = useState(0);

  const parseInput = () =>
    referenceString
      .split(" ")
      .map((n) => parseInt(n))
      .filter((n) => !isNaN(n));

  const runSimulation = () => {
    const pages = parseInput();
    const frames: (number | null)[] = Array(frameCount).fill(null);

    const steps: Step[] = [];
    let faults = 0;

    let fifoPointer = 0;
    const recent: number[] = [];

    pages.forEach((page, i) => {
      let hit = frames.includes(page);

      if (!hit) {
        faults++;

        if (frames.includes(null)) {
          frames[frames.indexOf(null)] = page;
        } else {
          let replaceIndex = 0;

          if (algorithm === "FIFO") {
            replaceIndex = fifoPointer;
            fifoPointer = (fifoPointer + 1) % frameCount;
          }

          else if (algorithm === "LRU") {
            let lruPage = recent[0];
            replaceIndex = frames.indexOf(lruPage);
          }

          else if (algorithm === "OPTIMAL") {
            let farthest = -1;
            let index = 0;

            frames.forEach((framePage, fi) => {
              const nextUse = pages.slice(i + 1).indexOf(framePage!);
              if (nextUse === -1) {
                index = fi;
                farthest = Infinity;
              } else if (nextUse > farthest) {
                farthest = nextUse;
                index = fi;
              }
            });

            replaceIndex = index;
          }

          frames[replaceIndex] = page;
        }
      }

      const idx = recent.indexOf(page);
      if (idx !== -1) recent.splice(idx, 1);
      recent.push(page);

      steps.push({
        page,
        frames: [...frames],
        hit,
      });
    });

    setResults(steps);
    setFaults(faults);
  };

  const clearAll = () => {
    setResults([]);
    setFaults(0);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6">
      <h1 className="text-3xl font-bold mb-6">Paging Simulator</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* THEORY */}
        <div className="bg-gray-800 p-6 rounded-xl">
          <h2 className="text-xl font-semibold mb-4">Hints</h2>

          {algorithm === "FIFO" && (
            <p className="text-sm text-gray-300">
              First In First Out replaces the page that entered memory first.
            </p>
          )}

          {algorithm === "LRU" && (
            <p className="text-sm text-gray-300">
              Least Recently Used replaces the page that has not been used for the longest time.
            </p>
          )}

          {algorithm === "OPTIMAL" && (
            <p className="text-sm text-gray-300">
              Optimal replaces the page that will not be used for the longest time in the future.
            </p>
          )}
        </div>

        {/* INPUT PANEL */}
        <div className="bg-gray-800 p-6 rounded-xl">
          <h2 className="text-xl font-semibold mb-4">Input Panel</h2>

          <div className="space-y-4">

            <div>
              <label className="text-sm text-gray-300 block mb-1">
                Page Reference String
              </label>
              <input
                value={referenceString}
                onChange={(e) => setReferenceString(e.target.value)}
                placeholder="Example: 7 0 1 2 0 3 0 4"
                className="w-full p-2 rounded bg-gray-700"
              />
            </div>

            <div>
              <label className="text-sm text-gray-300 block mb-1">
                Number of Frames
              </label>
              <input
                type="number"
                min={1}
                value={frameCount}
                onChange={(e) => setFrameCount(Number(e.target.value))}
                className="w-full p-2 rounded bg-gray-700"
              />
            </div>

            <select
              value={algorithm}
              onChange={(e) => setAlgorithm(e.target.value)}
              className="w-full p-2 rounded bg-gray-700"
            >
              <option value="FIFO">FIFO</option>
              <option value="LRU">LRU</option>
              <option value="OPTIMAL">Optimal</option>
            </select>

            <button
              onClick={runSimulation}
              className="border-2 border-blue-700  w-full py-2 rounded hover:bg-blue-800"
            >
              Run Simulation
            </button>

            <button
              onClick={clearAll}
              className="border-2 border-rose-800 w-full py-2  rounded hover:bg-rose-900"
            >
              Clear
            </button>
          </div>
        </div>

        {/* VISUALIZATION */}
        <div className="bg-gray-800 p-6 rounded-xl">
          <h2 className="text-xl font-semibold mb-4">Visualization</h2>

          {results.length === 0 ? (
            <p className="text-gray-400">Run simulation to see result</p>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="table-auto border-collapse w-full text-center">

                  <thead>
                    <tr>
                      <th className="p-2">Page</th>
                      {results.map((step, i) => (
                        <th key={i} className="p-2 bg-gray-700">
                          {step.page}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {[...Array(frameCount)].map((_, frameIndex) => (
                      <tr key={frameIndex}>
                        <td className="p-2 font-semibold">
                          Frame {frameIndex + 1}
                        </td>

                        {results.map((step, i) => (
                          <td
                            key={i}
                            className={`p-2 transition-all duration-300 ${
                              step.hit
                                ? "bg-lime-300 text-black border-2 border-green-900"
                                : "bg-rose-900 text-white"
                            }`}
                          >
                            {step.frames[frameIndex] ?? "-"}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>

                </table>
              </div>

              <div className="mt-4 text-sm">
                <p>Total Page Faults: {faults}</p>
              </div>

              {/* LEGEND */}
              <div className="flex gap-4 mt-4 text-sm">

                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-lime-300"></div>
                  Page Hit
                </div>

                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-rose-900"></div>
                  Page Fault
                </div>

              </div>
            </>
          )}
        </div>

      </div>
    </div>
  );
};

export default PagingPage;