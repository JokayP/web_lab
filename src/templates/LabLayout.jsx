import Icon from '../atoms/Icon';

export default function LabLayout({ children, onLogout, dashboard }) {
  return <div className="shell">
    <header className="masthead">
      <div className="flex items-center gap-2"><span aria-hidden="true" className="crest">∑</span><b className="brand">web_lab</b></div>
      {onLogout && <button className="logout" onClick={onLogout}><Icon name="logout" size={17} />Cerrar sesión</button>}
    </header>
    <main className={dashboard ? 'dashboard' : onLogout ? 'workspace' : 'workspace login'}>{children}</main>
  </div>;
}
