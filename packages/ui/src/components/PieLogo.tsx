interface PieLogoIconProps {
  className?: string;
  iconClassName?: string;
}

export function PieLogoIcon({ className = "h-8 w-8", iconClassName = "h-5 w-5" }: PieLogoIconProps) {
  return (
    <div className={`${className} pie-brand-mark flex items-center justify-center shrink-0`} aria-hidden="true">
      <svg
        viewBox="0 0 24 24"
        className={`${iconClassName} text-white`}
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        <path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z" />
        <path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z" />
        <path d="M12 18V11.5C12 9.5 10.5 8.5 9 8.5" />
        <path d="M12 11.5C12 9.5 13.5 8.5 15 8.5" />
      </svg>
    </div>
  );
}
