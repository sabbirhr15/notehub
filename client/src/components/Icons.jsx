// Small line icons drawn with SVG, so no icon package is needed.
function Icon({ size = 16, label, children }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {children}
    </svg>
  );
}

export function LogoIcon(props) {
  return (
    <Icon {...props}>
      <path d="M5 3h10l4 4v14H5z" />
      <path d="M9 11h6M9 15h6" />
    </Icon>
  );
}

export function HeartIcon(props) {
  return (
    <Icon {...props}>
      <path d="M12 20s-7-4.4-9-9c-1.2-3 .8-6.5 4.2-6.5 2.1 0 3.6 1.2 4.8 2.9 1.2-1.7 2.7-2.9 4.8-2.9 3.4 0 5.4 3.5 4.2 6.5-2 4.6-9 9-9 9z" />
    </Icon>
  );
}

export function DownloadIcon(props) {
  return (
    <Icon {...props}>
      <path d="M12 3v12M7 10l5 5 5-5M4 21h16" />
    </Icon>
  );
}

export function BookmarkIcon(props) {
  return (
    <Icon {...props}>
      <path d="M6 3h12v18l-6-4-6 4z" />
    </Icon>
  );
}
