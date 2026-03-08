import { BrowserRouter, Routes, Route } from "react-router-dom"
import HomePage from "../pages/HomePage"
import SchedulingPage from "../pages/SchedulingPage"
import PagingPage from "../pages/PagingPage"

const AppRouter = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/scheduling" element={<SchedulingPage />} />
        <Route path="/paging" element={<PagingPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default AppRouter