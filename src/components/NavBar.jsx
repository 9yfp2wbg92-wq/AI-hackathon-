import { NavLink } from 'react-router-dom'

const links = [
  { to: '/', label: '众生碑' },
  { to: '/welcome', label: '入宫迎宾' },
  { to: '/farewell', label: '离宫送别' },
]

export default function NavBar() {
  return (
    <nav className="h-12 shrink-0 border-b border-palace-gold/20 bg-palace-brown/80 backdrop-blur-sm">
      <div className="h-full max-w-[1920px] mx-auto px-6 flex items-center justify-between">
        <div className="flex items-center gap-2 font-serif text-palace-gold text-sm tracking-widest">
          <svg className="w-5 h-5" viewBox="0 0 32 32" aria-hidden="true">
            <rect width="32" height="32" rx="4" fill="#8B0000"/>
            <rect x="2" y="2" width="28" height="28" rx="3" fill="none" stroke="#D4AF37" strokeWidth="1.5"/>
            <text x="16" y="22" textAnchor="middle" fill="#D4AF37" fontSize="16" fontFamily="serif" fontWeight="bold">宫</text>
          </svg>
          AI迎宾作诗大屏
        </div>
        <div className="flex gap-1">
          {links.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `px-4 py-1.5 text-sm font-serif tracking-wider rounded-sm transition-colors ${
                  isActive
                    ? 'bg-palace-red text-palace-gold border border-palace-gold/50'
                    : 'text-palace-paper/70 hover:text-palace-gold'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  )
}
