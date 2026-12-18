

import './App.css'

import LeadPage from './pages/LeadPage/LeadPage.jsx'
import Sidebar from './components/LeftNavBar/LeftNavBar.jsx'

function App() {
  return (
    <div className="app-layout">
      <Sidebar activeItem="leads" />
      <main className="app-main">
        <LeadPage />
    </main>
</div>
  )
}

export default App
