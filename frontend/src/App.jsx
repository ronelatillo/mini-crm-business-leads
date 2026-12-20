import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import './App.css'
import Sidebar from './components/LeftNavBar/LeftNavBar.jsx'
import { DEFAULT_PATH, ROUTES } from './routes.jsx'

function AppLayout() {
  return (
    <div className="app-layout">
      <Sidebar />
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  )
}

function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to={DEFAULT_PATH} replace />} />
        {ROUTES.map(({ path, element }) => (
          <Route key={path} path={path} element={element} />
        ))}
        <Route path="*" element={<Navigate to={DEFAULT_PATH} replace />} />
      </Route>
    </Routes>
  )
}

export default App