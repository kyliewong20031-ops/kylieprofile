import { useId } from "react";

/** Round badge with slowly rotating text and a heart in the middle. */
export function Badge({ className = "" }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <span className={`badge-circle ${className}`} aria-hidden="true">
      <svg viewBox="0 0 100 100" className="badge-circle__ring">
        <defs>
          <path id={`bp${id}`} d="M50,50 m-36,0 a36,36 0 1,1 72,0 a36,36 0 1,1 -72,0" />
        </defs>
        <text>
          <textPath href={`#bp${id}`} startOffset="0" textLength="224" lengthAdjust="spacing">
            KYLIE · LITTLE MOMENTS · EVERYDAY ·
          </textPath>
        </text>
      </svg>
      <span className="badge-circle__heart">♡</span>
    </span>
  );
}
