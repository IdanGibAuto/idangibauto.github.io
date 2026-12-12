// The site's mark: three apps on the shelf and a new one arriving. It is the
// same picture as the browser-tab icon and the profile picture of every account
// (ops/assets/profile-image.svg), so it keeps its own colours in light and dark
// mode and is drawn once, in public/favicon.svg.
export function Logo({ className = 'size-8' }: { className?: string }) {
  return <img src="/favicon.svg" alt="" aria-hidden="true" width={32} height={32} className={`shrink-0 ${className}`} />;
}
