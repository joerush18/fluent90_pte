import { Route, Routes } from 'react-router-dom'
import AppShell from './components/layout/AppShell'
import PracticeLayout from './components/layout/PracticeLayout'
import Home from './pages/Home'
import PracticePicker from './pages/PracticePicker'
import ModulePage from './pages/ModulePage'
import StudyNotes from './pages/StudyNotes'
import StudyOverview from './pages/StudyOverview'
import PracticeRunner from './pages/PracticeRunner'
import MockHome from './pages/MockHome'
import MockExam from './pages/MockExam'
import Dashboard from './pages/Dashboard'
import NotFound from './pages/NotFound'
import Settings from './pages/Settings'

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<Home />} />
        <Route element={<PracticeLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/mock" element={<MockHome />} />
          <Route path="/practice" element={<PracticePicker />} />
          <Route path="/practice/:typeId" element={<ModulePage />} />
        </Route>
        <Route path="/practice/:typeId/:questionId" element={<PracticeRunner />} />
        <Route path="/study" element={<StudyOverview />} />
        <Route path="/study/:typeId" element={<StudyNotes />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="/mock/:sessionId" element={<MockExam />} />
    </Routes>
  )
}
