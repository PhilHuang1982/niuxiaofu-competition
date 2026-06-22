import { useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Opening from './components/TaijiOpening'
import CampusMap from './pages/CampusMap'
import TeacherScene from './pages/TeacherScene'

export default function App() {
  const [openingDone, setOpeningDone] = useState(false)

  if (!openingDone) {
    return <Opening onDone={() => setOpeningDone(true)} />
  }

  return (
    <Routes>
      <Route path="/campus" element={<CampusMap />} />
      <Route path="/teacher/:teacherId" element={<TeacherScene />} />
      <Route path="*" element={<Navigate to="/campus" replace />} />
    </Routes>
  )
}
