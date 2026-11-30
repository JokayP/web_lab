export default function LabLayout({ children, onLogout }) {
  return <div className="shell">
    <header className="masthead">
      <div className="flex items-center gap-2"><span aria-hidden="true" className="crest">∑</span><b className="brand">web_lab</b></div>
      {onLogout && <button className="textlink" onClick={onLogout}>Cerrar sesión</button>}
    </header>
    <main className={onLogout ? 'workspace' : 'workspace login'}>{children}</main>
  </div>;
}
