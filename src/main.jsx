import { Activity, StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import LabLayout from './templates/LabLayout';
import { LoginPage, MenuPage } from './pages/Access';
import { Calculator, Sum } from './pages/Tools';
import CharacterSearch from './pages/CharacterSearch';
import PracticeForm from './pages/PracticeForm';
import './style.css';

const sessionTools = { sum: Sum, calculator: Calculator, form: PracticeForm };

function App() {
  const [page, setPage] = useState('login');
  const menu = () => setPage('menu');
  return <LabLayout onLogout={page === 'login' ? undefined : () => setPage('login')}>
    {page === 'login' ? <LoginPage onSuccess={menu} /> : <>
      {page === 'menu' ? <MenuPage onSelect={setPage} /> :
        <button className="textlink mb-6" onClick={menu}>Volver a herramientas</button>}
      {Object.entries(sessionTools).map(([id, Tool]) =>
        <Activity key={id} mode={page === id ? 'visible' : 'hidden'}>
          <div className="appear"><Tool /></div>
        </Activity>
      )}
      {page === 'api' && <CharacterSearch />}
    </>}
  </LabLayout>;
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
