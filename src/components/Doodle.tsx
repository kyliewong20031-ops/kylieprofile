/** Small hand-drawn-style stickers placed between words in big headlines. */
const doodles = {
  heart: (
    <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" fill="var(--blush-deep)" stroke="var(--ink)" strokeWidth="1.4" />
  ),
  flower: (
    <g stroke="var(--ink)" strokeWidth="1.3">
      {[0, 72, 144, 216, 288].map((r) => (
        <ellipse key={r} cx="12" cy="6.5" rx="3.6" ry="5" fill="var(--white)" transform={`rotate(${r} 12 12)`} />
      ))}
      <circle cx="12" cy="12" r="2.8" fill="var(--blush-deep)" />
    </g>
  ),
  cup: (
    <g stroke="var(--ink)" strokeWidth="1.4">
      <path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Z" fill="var(--white)" />
      <path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H16.5" fill="none" />
      <path d="M8 3.5c0 1.5 1.5 1.5 1.5 3M12 3.5c0 1.5 1.5 1.5 1.5 3" fill="none" strokeLinecap="round" />
    </g>
  ),
  camera: (
    <g stroke="var(--ink)" strokeWidth="1.4">
      <rect x="3" y="7" width="18" height="12" rx="3" fill="var(--grey)" />
      <path d="M8 7l1.5-2.5h5L16 7" fill="var(--grey)" />
      <circle cx="12" cy="13" r="3.6" fill="var(--white)" />
    </g>
  ),
  sparkle: (
    <path d="M12 2c.8 5.4 4.6 9.2 10 10-5.4.8-9.2 4.6-10 10-.8-5.4-4.6-9.2-10-10 5.4-.8 9.2-4.6 10-10Z" fill="var(--white)" stroke="var(--ink)" strokeWidth="1.3" />
  ),
  bow: (
    <g stroke="var(--ink)" strokeWidth="1.3" fill="var(--blush-deep)">
      <path d="M12 12 4 7v10l8-5Z" />
      <path d="M12 12l8-5v10l-8-5Z" />
      <path d="M12 12l-3 9M12 12l3 9" fill="none" />
      <circle cx="12" cy="12" r="2" fill="var(--white)" />
    </g>
  ),
};

export type DoodleName = keyof typeof doodles;

export function Doodle({ name }: { name: DoodleName }) {
  return (
    <svg className="doodle" viewBox="0 0 24 24" aria-hidden="true">
      {doodles[name]}
    </svg>
  );
}
