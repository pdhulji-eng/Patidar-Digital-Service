interface BrandLogoProps {
  size?: number;
  className?: string;
}

export function BrandLogo({ size = 40, className = '' }: BrandLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 512 512"
      fill="none"
      aria-label="Patidar Digital Solutions Logo"
      className={className}
    >
      <defs>
        <linearGradient id="pdsNavyBg" x1="0" y1="0" x2="512" y2="512" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0B1B36" />
          <stop offset="100%" stopColor="#143264" />
        </linearGradient>
        <linearGradient id="pdsSaffron" x1="140" y1="100" x2="260" y2="412" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FF8C1A" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
        <linearGradient id="pdsBlue" x1="210" y1="110" x2="395" y2="295" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="112" fill="url(#pdsNavyBg)" />
      <rect
        x="20"
        y="20"
        width="472"
        height="472"
        rx="96"
        stroke="#F59E0B"
        strokeOpacity="0.4"
        strokeWidth="8"
      />
      <path
        d="M214 114H294C355 114 396 154 396 208C396 262 355 302 294 302H228V248H290C321 248 340 232 340 208C340 184 321 168 290 168H214V114Z"
        fill="url(#pdsBlue)"
      />
      <path
        d="M148 114H224V340C224 374 198 398 166 398H148V114Z"
        fill="url(#pdsSaffron)"
      />
      <circle cx="358" cy="346" r="24" fill="#F59E0B" />
      <circle cx="358" cy="346" r="10" fill="#FFFFFF" />
      <path d="M224 346H326" stroke="#F59E0B" strokeWidth="12" strokeLinecap="round" />
    </svg>
  );
}
