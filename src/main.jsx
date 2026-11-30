import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import LabLayout from './templates/LabLayout';
import { LoginPage, MenuPage } from './pages/Access';
import { Calculator, Sum } from './pages/Tools';
import CharacterSearch from './pages/CharacterSearch';
import PracticeForm from './pages/PracticeForm';
import './style.css';

const tools = { sum: Sum, calculator: Calculator, api: CharacterSearch, form: PracticeForm };

function App() {
  const [page, setPage] = useState('login');
  const Tool = tools[page];
  const menu = () => setPage('menu');
  return <LabLayout onLogout={page === 'login' ? undefined : () => setPage('login')}>
    <div key={page} className="appear">
      {page === 'login' && <LoginPage onSuccess={menu} />}
      {page === 'menu' && <MenuPage onSelect={setPage} />}
      {Tool && <>
        <button className="textlink mb-6" onClick={menu}>Volver a herramientas</button>
        <Tool />
      </>}
    </div>
  </LabLayout>;
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
