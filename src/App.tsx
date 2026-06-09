import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { UserProvider } from './context/UserContext'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import AddNote from './pages/AddNote'
import NotesLibrary from './pages/NotesLibrary'
import NoteDetail from './pages/NoteDetail'
import WorkPackets from './pages/WorkPackets'
import WorkPacketDetail from './pages/WorkPacketDetail'
import Insights from './pages/Insights'

export default function App() {
  return (
    <UserProvider>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="notes" element={<NotesLibrary />} />
          <Route path="notes/new" element={<AddNote />} />
          <Route path="notes/:id" element={<NoteDetail />} />
          <Route path="notes/:id/edit" element={<AddNote />} />
          <Route path="work-packets" element={<WorkPackets />} />
          <Route path="work-packets/:id" element={<WorkPacketDetail />} />
          <Route path="insights" element={<Insights />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
    </UserProvider>
  )
}
