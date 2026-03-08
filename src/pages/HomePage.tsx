import { Link } from "react-router-dom"
import { FaMicrochip, FaMemory } from "react-icons/fa"

const HomePage = () => {
  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center px-6 py-16">

      {/* HEADER */}
      <h1 className="text-5xl font-bold mb-4 tracking-wide">
        SysVisor
      </h1>

      <p className="text-gray-400 text-center max-w-xl mb-12">
        SysVisor is an interactive Operating System simulator that helps
        students visualize CPU scheduling and memory management algorithms.
        Learn how operating systems manage processes and memory through
        step-by-step simulations.
      </p>

      {/* MAIN MODULES */}
      <div className="grid md:grid-cols-2 gap-10 w-full max-w-4xl">

        {/* Scheduling */}
        <Link
          to="/scheduling"
          className="bg-gray-800 p-8 rounded-xl shadow-lg hover:bg-gray-700 hover:scale-105 transition duration-300"
        >
          <div className="flex items-center gap-3 mb-3">
            <FaMicrochip className="text-2xl text-green-400" />
            <h2 className="text-xl font-semibold">
              CPU Scheduling
            </h2>
          </div>

          <p className="text-gray-400 text-sm mb-4">
            Simulate how the CPU selects processes for execution.
          </p>

          <ul className="text-sm text-gray-300 list-disc list-inside">
            <li>First Come First Serve (FCFS)</li>
            <li>Shortest Job First (SJF)</li>
            <li>Priority Scheduling</li>
            <li>Round Robin</li>
          </ul>
        </Link>


        {/* Paging */}
        <Link
          to="/paging"
          className="bg-gray-800 p-8 rounded-xl shadow-lg hover:bg-gray-700 hover:scale-105 transition duration-300"
        >
          <div className="flex items-center gap-3 mb-3">
            <FaMemory className="text-2xl text-blue-400" />
            <h2 className="text-xl font-semibold">
              Memory Paging
            </h2>
          </div>

          <p className="text-gray-400 text-sm mb-4">
            Understand how operating systems manage memory using page
            replacement algorithms.
          </p>

          <ul className="text-sm text-gray-300 list-disc list-inside">
            <li>FIFO</li>
            <li>LRU</li>
            <li>Optimal</li>
            <li>Page Hit / Page Fault visualization</li>
          </ul>
        </Link>

      </div>


      {/* ABOUT */}
      <div className="mt-16 max-w-3xl text-center">
        <h2 className="text-2xl font-semibold mb-4">
          About SysVisor
        </h2>

        <p className="text-gray-400 text-sm leading-relaxed">
          This simulator was built to help learners explore core
          Operating System concepts interactively. Instead of reading
          algorithms statically, SysVisor lets you observe how scheduling
          and memory management techniques behave dynamically.
        </p>
      </div>


    


      {/* FOOTER */}
      <footer className="mt-16 text-gray-500 text-sm">
        SysVisor • Operating System Algorithm Visualizer
      </footer>

    </div>
  )
}

export default HomePage