export function RubiksCube({ className }: { className?: string }) {
  return (
    <span className={className} data-rubiks-cube="" aria-hidden="true">
      <svg
        viewBox="0 0 110 103"
        width="100%"
        height="100%"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="rubiks-shade-top" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#8a847a" stopOpacity="0.16" />
          </linearGradient>
          <linearGradient id="rubiks-shade-front" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.10" />
            <stop offset="100%" stopColor="#3a0000" stopOpacity="0.22" />
          </linearGradient>
          <linearGradient id="rubiks-shade-right" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7eb3ea" stopOpacity="0.10" />
            <stop offset="100%" stopColor="#021529" stopOpacity="0.32" />
          </linearGradient>
        </defs>
        <ellipse cx="43.44" cy="91.50" rx="40.32" ry="4.2" fill="#1a1410" opacity="0.18" />
        <polygon points="31.98,6.00 103.98,6.00 78.00,21.00 6.00,21.00" fill="#161616" />
        <polygon points="32.98,6.33 53.86,6.33 46.32,10.68 25.44,10.68" fill="#f8f6f2" />
        <polygon points="56.98,6.33 77.86,6.33 70.32,10.68 49.44,10.68" fill="#ffffff" />
        <polygon points="80.98,6.33 101.86,6.33 94.32,10.68 73.44,10.68" fill="#efece6" />
        <polygon points="24.32,11.33 45.20,11.33 37.66,15.68 16.78,15.68" fill="#f4f1eb" />
        <polygon points="48.32,11.33 69.20,11.33 61.66,15.68 40.78,15.68" fill="#fbfaf7" />
        <polygon points="72.32,11.33 93.20,11.33 85.66,15.68 64.78,15.68" fill="#e8e4dc" />
        <polygon points="15.66,16.33 36.54,16.33 29.00,20.67 8.12,20.67" fill="#f1eee8" />
        <polygon points="39.66,16.33 60.54,16.33 53.00,20.67 32.12,20.67" fill="#f7f5f1" />
        <polygon points="63.66,16.33 84.54,16.33 77.00,20.67 56.12,20.67" fill="#ebe7e0" />
        <polygon points="31.98,6.00 103.98,6.00 78.00,21.00 6.00,21.00" fill="url(#rubiks-shade-top)" />
        <polygon points="6.00,21.00 78.00,21.00 78.00,93.00 6.00,93.00" fill="#161616" />
        <polygon points="7.56,22.56 28.44,22.56 28.44,43.44 7.56,43.44" fill="#d13a3a" />
        <polygon points="31.56,22.56 52.44,22.56 52.44,43.44 31.56,43.44" fill="#e04545" />
        <polygon points="55.56,22.56 76.44,22.56 76.44,43.44 55.56,43.44" fill="#c43131" />
        <polygon points="7.56,46.56 28.44,46.56 28.44,67.44 7.56,67.44" fill="#c82e2e" />
        <polygon points="31.56,46.56 52.44,46.56 52.44,67.44 31.56,67.44" fill="#d83c3c" />
        <polygon points="55.56,46.56 76.44,46.56 76.44,67.44 55.56,67.44" fill="#b72727" />
        <polygon points="7.56,70.56 28.44,70.56 28.44,91.44 7.56,91.44" fill="#b42424" />
        <polygon points="31.56,70.56 52.44,70.56 52.44,91.44 31.56,91.44" fill="#c43333" />
        <polygon points="55.56,70.56 76.44,70.56 76.44,91.44 55.56,91.44" fill="#a51f1f" />
        <polygon points="6.00,21.00 78.00,21.00 78.00,93.00 6.00,93.00" fill="url(#rubiks-shade-front)" />
        <polygon points="78.00,21.00 103.98,6.00 103.98,78.00 78.00,93.00" fill="#161616" />
        <polygon points="78.56,22.23 86.10,17.89 86.10,38.77 78.56,43.11" fill="#1a5fad" />
        <polygon points="87.22,17.23 94.76,12.89 94.76,33.77 87.22,38.11" fill="#2470c4" />
        <polygon points="95.88,12.24 103.42,7.89 103.42,28.77 95.88,33.11" fill="#15539a" />
        <polygon points="78.56,46.23 86.10,41.89 86.10,62.77 78.56,67.11" fill="#164e96" />
        <polygon points="87.22,41.23 94.76,36.88 94.76,57.77 87.22,62.11" fill="#1d63b5" />
        <polygon points="95.88,36.23 103.42,31.89 103.42,52.77 95.88,57.11" fill="#134587" />
        <polygon points="78.56,70.23 86.10,65.89 86.10,86.77 78.56,91.11" fill="#123f7c" />
        <polygon points="87.22,65.23 94.76,60.89 94.76,81.77 87.22,86.11" fill="#1859a6" />
        <polygon points="95.88,60.23 103.42,55.89 103.42,76.77 95.88,81.11" fill="#0f366c" />
        <polygon points="78.00,21.00 103.98,6.00 103.98,78.00 78.00,93.00" fill="url(#rubiks-shade-right)" />
        <polyline points="6.00,21.00 78.00,21.00 78.00,93.00 6.00,93.00 6.00,21.00" fill="none" stroke="#0d0d0d" strokeWidth="0.6" strokeLinejoin="round" opacity="0.35" />
        <polyline points="78.00,21.00 103.98,6.00 103.98,78.00" fill="none" stroke="#0d0d0d" strokeWidth="0.6" strokeLinejoin="round" opacity="0.28" />
        <polyline points="6.00,21.00 31.98,6.00 103.98,6.00" fill="none" stroke="#0d0d0d" strokeWidth="0.6" strokeLinejoin="round" opacity="0.22" />
        <polyline points="6.00,21.00 78.00,21.00" fill="none" stroke="#ffffff" strokeWidth="0.7" opacity="0.28" strokeLinecap="round" />
      </svg>
    </span>
  );
}
