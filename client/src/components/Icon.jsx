const PATHS = {
  home: 'M3 11.2 12 4l9 7.2V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  board: 'M4 4h4.5v16H4zM9.75 4h4.5v11h-4.5zM15.5 4H20v7h-4.5z',
  add: 'M10.5 4h3v6.5H20v3h-6.5V20h-3v-6.5H4v-3h6.5z',
  logout: 'M4 4h9v3H7v10h6v3H4zM15 7.5 20.5 12 15 16.5v-3H10v-3h5z',
  search:
    'M10.5 3a7.5 7.5 0 0 1 6 12l4.7 4.8-1.9 1.8-4.7-4.7A7.5 7.5 0 1 1 10.5 3m0 2.6a4.9 4.9 0 1 0 0 9.8 4.9 4.9 0 0 0 0-9.8',
};

/** Decorative icon: always used next to visible or screen-reader text. */
export default function Icon({ name }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
