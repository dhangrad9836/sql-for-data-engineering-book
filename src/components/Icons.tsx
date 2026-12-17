interface IconProps {
  size?: number;
  className?: string;
}

function Svg({
  size = 18,
  children,
  className,
}: IconProps & { children: React.ReactNode; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  );
}

export const SearchIcon = ({ size, className }: IconProps) => (
  <Svg size={size} className={className}><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></Svg>
);

export const MenuIcon = ({ size, className }: IconProps) => (
  <Svg size={size} className={className}><path d="M4 7h16M4 12h16M4 17h16" /></Svg>
);

export const CloseIcon = ({ size, className }: IconProps) => (
  <Svg size={size} className={className}><path d="M6 6l12 12M18 6L6 18" /></Svg>
);

export const ArrowLeftIcon = ({ size, className }: IconProps) => (
  <Svg size={size} className={className}><path d="M19 12H5M11 6l-6 6 6 6" /></Svg>
);

export const ArrowRightIcon = ({ size, className }: IconProps) => (
  <Svg size={size} className={className}><path d="M5 12h14M13 6l6 6-6 6" /></Svg>
);

export const CheckIcon = ({ size, className }: IconProps) => (
  <Svg size={size} className={className}><path d="M4.5 12.5l5 5L19.5 7" /></Svg>
);

export const ChevronDownIcon = ({ size, className }: IconProps) => (
  <Svg size={size} className={className}><path d="M6 9l6 6 6-6" /></Svg>
);

export const ChevronRightIcon = ({ size, className }: IconProps) => (
  <Svg size={size} className={className}><path d="M9 6l6 6-6 6" /></Svg>
);

export const BookIcon = ({ size, className }: IconProps) => (
  <Svg size={size} className={className}><path d="M4 5.5A2.5 2.5 0 016.5 3H12v17H6.5A2.5 2.5 0 014 17.5v-12zM12 3h5.5A2.5 2.5 0 0120 5.5v12a2.5 2.5 0 01-2.5 2.5H12" /></Svg>
);

export const ExternalIcon = ({ size, className }: IconProps) => (
  <Svg size={size} className={className}><path d="M14 4h6v6M20 4l-9 9M18 14v4.5a1.5 1.5 0 01-1.5 1.5h-11A1.5 1.5 0 014 18.5v-11A1.5 1.5 0 015.5 6H10" /></Svg>
);

export const ClockIcon = ({ size, className }: IconProps) => (
  <Svg size={size} className={className}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></Svg>
);

export const ListIcon = ({ size, className }: IconProps) => (
  <Svg size={size} className={className}><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" /></Svg>
);

export const LightbulbIcon = ({ size, className }: IconProps) => (
  <Svg size={size} className={className}><path d="M9 18h6M10 21h4M8.5 14.5A6 6 0 1115.5 14.5c-.8.6-1.2 1.2-1.4 2.1h-4.2c-.2-.9-.6-1.5-1.4-2.1z" /></Svg>
);

export const EyeIcon = ({ size, className }: IconProps) => (
  <Svg size={size} className={className}><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="2.7" /></Svg>
);

export const InfoIcon = ({ size, className }: IconProps) => (
  <Svg size={size} className={className}><circle cx="12" cy="12" r="8.5" /><path d="M12 11v5.5M12 7.7h.01" /></Svg>
);

export const SparkIcon = ({ size, className }: IconProps) => (
  <Svg size={size} className={className}><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z" /></Svg>
);

export const CompassIcon = ({ size, className }: IconProps) => (
  <Svg size={size} className={className}><circle cx="12" cy="12" r="8.5" /><path d="M15.5 8.5l-2 5-5 2 2-5 5-2z" /></Svg>
);
