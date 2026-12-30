const paths = {
  sum: 'M12 4v16M4 12h16',
  calculator: 'M6 2.5h12a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2ZM8 7h8M8 12h.1M12 12h.1M16 12h.1M8 16.5h.1M12 16.5h.1M16 16.5h.1',
  api: 'M8 6 2 12l6 6M16 6l6 6-6 6M14 3l-4 18',
  form: 'M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2M8 2h8v4H8zM8 14l3 3 5-6',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  logout: 'M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h5M9 12h12m-5-5 5 5-5 5',
  progress: 'M11 3a9 9 0 1 0 10 10H11ZM15 2v7h7a9 9 0 0 0-7-7Z',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
  reset: 'M3 4v6h6M3 10a9 9 0 1 1 2 8',
};

export default function Icon({ name, size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true"
    stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <path d={paths[name]} />
  </svg>;
}
