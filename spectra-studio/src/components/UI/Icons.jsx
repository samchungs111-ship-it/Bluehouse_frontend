const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

function Svg({ size = 18, children, ...rest }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...base} {...rest}>
      {children}
    </svg>
  );
}

export const PlayIcon = (p) => (
  <Svg {...p}>
    <polygon points="6 3 20 12 6 21 6 3" fill="currentColor" stroke="none" />
  </Svg>
);
export const PauseIcon = (p) => (
  <Svg {...p}>
    <rect x="6" y="4" width="4" height="16" fill="currentColor" stroke="none" />
    <rect x="14" y="4" width="4" height="16" fill="currentColor" stroke="none" />
  </Svg>
);
export const SkipBackIcon = (p) => (
  <Svg {...p}>
    <polygon points="19 20 9 12 19 4 19 20" fill="currentColor" stroke="none" />
    <line x1="5" y1="4" x2="5" y2="20" />
  </Svg>
);
export const SkipForwardIcon = (p) => (
  <Svg {...p}>
    <polygon points="5 4 15 12 5 20 5 4" fill="currentColor" stroke="none" />
    <line x1="19" y1="4" x2="19" y2="20" />
  </Svg>
);
export const UploadIcon = (p) => (
  <Svg {...p}>
    <path d="M12 16V4" />
    <path d="M6 9l6-6 6 6" />
    <path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
  </Svg>
);
export const SunIcon = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="4.2" />
    <path d="M12 2.5v2.4M12 19v2.5M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M2.5 12h2.4M19 12h2.5M4.9 19l1.7-1.7M17.4 6.6l1.7-1.7" />
  </Svg>
);
export const MoonIcon = (p) => (
  <Svg {...p}>
    <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.8 6.8 0 0 0 10.5 10.5z" />
  </Svg>
);
export const TrashIcon = (p) => (
  <Svg {...p}>
    <polyline points="3 6 5 6 21 6" />
    <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m2 0v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V6h12z" />
  </Svg>
);
export const PlusIcon = (p) => (
  <Svg {...p}>
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </Svg>
);
export const ListMusicIcon = (p) => (
  <Svg {...p}>
    <path d="M4 6h11" />
    <path d="M4 12h11" />
    <path d="M4 18h7" />
    <circle cx="18" cy="16" r="2.4" />
    <path d="M20.4 16V6l-5 1.5" />
  </Svg>
);
export const LibraryIcon = (p) => (
  <Svg {...p}>
    <rect x="3" y="3" width="6" height="18" rx="1" />
    <rect x="11" y="6" width="6" height="15" rx="1" />
    <path d="M20 8l1.5 12.5-6 .7" />
  </Svg>
);
export const ScissorsIcon = (p) => (
  <Svg {...p}>
    <circle cx="6" cy="6" r="2.4" />
    <circle cx="6" cy="18" r="2.4" />
    <path d="M8.6 7.6L20 20M8.6 16.4L20 4" />
  </Svg>
);
export const MessagePlusIcon = (p) => (
  <Svg {...p}>
    <path d="M21 11.5a8.4 8.4 0 0 1-8.9 8.4A9 9 0 0 1 4 19l-3 1 1-3.2A8.4 8.4 0 1 1 21 11.5z" />
    <line x1="12" y1="8" x2="12" y2="13" />
    <line x1="9.5" y1="10.5" x2="14.5" y2="10.5" />
  </Svg>
);
export const CloseIcon = (p) => (
  <Svg {...p}>
    <line x1="6" y1="6" x2="18" y2="18" />
    <line x1="6" y1="18" x2="18" y2="6" />
  </Svg>
);
export const MenuIcon = (p) => (
  <Svg {...p}>
    <line x1="4" y1="7" x2="20" y2="7" />
    <line x1="4" y1="12" x2="20" y2="12" />
    <line x1="4" y1="17" x2="20" y2="17" />
  </Svg>
);
export const VolumeIcon = (p) => (
  <Svg {...p}>
    <polygon points="4 9 8 9 13 4 13 20 8 15 4 15 4 9" fill="currentColor" stroke="none" />
    <path d="M17 8.5a5 5 0 0 1 0 7" />
  </Svg>
);
export const WaveformIcon = (p) => (
  <Svg {...p}>
    <line x1="3" y1="12" x2="3" y2="12" />
    <path d="M3 12v0M6 9v6M9 5v14M12 8v8M15 3v18M18 9v6M21 12v0" />
  </Svg>
);
export const BarsIcon = (p) => (
  <Svg {...p}>
    <line x1="5" y1="19" x2="5" y2="9" />
    <line x1="10" y1="19" x2="10" y2="5" />
    <line x1="15" y1="19" x2="15" y2="12" />
    <line x1="20" y1="19" x2="20" y2="7" />
  </Svg>
);
export const MoreIcon = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="5" r="1.2" fill="currentColor" stroke="none" />
    <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
    <circle cx="12" cy="19" r="1.2" fill="currentColor" stroke="none" />
  </Svg>
);
