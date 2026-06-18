export default function ScreenLayout({ children, className = '' }) {
  return (
    <div
      className={`h-full w-full overflow-hidden flex items-center justify-center px-6 md:px-12 ${className}`}
    >
      {children}
    </div>
  )
}
