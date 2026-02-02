import { useState, useRef, useEffect } from 'react'
import {
    Home,
    Filter,
    MessageCircle,
    Gift,
    ChevronDown,
    ChevronRight,
    Building2,
    User,
    LogOut,
    ChevronUp,
    Settings
} from 'lucide-react'
import { cn } from '../../lib/utils'
import { useAuth } from '../../contexts/AuthContext'
import { useNavigate, useLocation } from 'react-router-dom'

export function Sidebar() {
    const [isFunnelOpen, setIsFunnelOpen] = useState(true)
    const navigate = useNavigate()
    const location = useLocation()

    const { user: authUser, signOut } = useAuth();

    // Determine active item based on current route
    const getActiveItem = () => {
        if (location.pathname === '/settings') return 'settings'
        if (location.pathname === '/') return 'inicio'
        return 'inicio'
    }
    const [activeItem, setActiveItem] = useState(getActiveItem())

    // Use auth data or fallback
    const user = {
        name: authUser?.email?.split('@')[0] || "User",
        email: authUser?.email || "user@fluxo.com",
        avatar: null
    }

    const companies = [
        { id: 1, name: "Fluxo Automações" },
        { id: 2, name: "Cliente Alpha" },
        { id: 3, name: "Cliente Beta" }
    ]

    const [selectedCompany, setSelectedCompany] = useState(companies[0])
    const [showCompanyMenu, setShowCompanyMenu] = useState(false)
    const companyMenuRef = useRef<HTMLDivElement>(null)

    // Click outside handler for company menu
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (companyMenuRef.current && !companyMenuRef.current.contains(event.target as Node)) {
                setShowCompanyMenu(false)
            }
        }
        document.addEventListener("mousedown", handleClickOutside)
        return () => {
            document.removeEventListener("mousedown", handleClickOutside)
        }
    }, [companyMenuRef])

    const primaryMenuItems = [
        { id: 'inicio', label: 'Início', icon: Home, type: 'link', path: '/' },
        {
            id: 'funil',
            label: 'Funil',
            icon: Filter,
            type: 'submenu',
            children: [
                { id: 'lancamento', label: 'Lançamento' },
                { id: 'lancamento-pago', label: 'Lançamento Pago' },
                { id: 'perpetuo', label: 'Perpétuo' },
                { id: 'mentoria', label: 'Mentoria' }
            ]
        },
        { id: 'settings', label: 'Configurações', icon: Settings, type: 'link', path: '/settings' }
    ]

    const secondaryMenuItems = [
        { id: 'suporte', label: 'Suporte', icon: MessageCircle, type: 'link', external: true, href: 'https://wa.me/' },
        { id: 'indique', label: 'Indique e Ganhe', icon: Gift, type: 'link', highlight: true }
    ]

    const handleMenuClick = (item: any) => {
        setActiveItem(item.id)
        if (item.path) {
            navigate(item.path)
        }
    }

    const renderMenuItem = (item: any) => (
        <div key={item.id}>
            {item.type === 'link' ? (
                <button
                    onClick={() => handleMenuClick(item)}
                    className={cn(
                        "w-full flex items-center gap-3 px-4 py-3 rounded-sm transition-all duration-200 group relative",
                        activeItem === item.id
                            ? "bg-flux-orange/10 text-flux-orange border border-flux-orange/30"
                            : "text-flux-text hover:bg-white/5 hover:text-white border border-transparent",
                        item.highlight && "mt-1 border-flux-active/30 bg-flux-active/5 text-flux-active hover:bg-flux-active/10 hover:border-flux-active/50"
                    )}
                >
                    <item.icon className={cn(
                        "w-4 h-4",
                        item.highlight ? "text-flux-active" : (activeItem === item.id ? "text-flux-orange" : "text-gray-500 group-hover:text-white")
                    )} />
                    <span className="font-mono text-xs uppercase tracking-wider">{item.label}</span>
                    {activeItem === item.id && (
                        <div className="absolute right-2 w-1.5 h-1.5 rounded-full bg-flux-orange animate-pulse" />
                    )}
                </button>
            ) : (
                // SUBMENU (Funil)
                <div className="flex flex-col gap-1">
                    <button
                        onClick={() => setIsFunnelOpen(!isFunnelOpen)}
                        className={cn(
                            "w-full flex items-center justify-between px-4 py-3 rounded-sm transition-all duration-200 group text-flux-text hover:bg-white/5 hover:text-white border border-transparent"
                        )}
                    >
                        <div className="flex items-center gap-3">
                            <item.icon className="w-4 h-4 text-gray-500 group-hover:text-white" />
                            <span className="font-mono text-xs uppercase tracking-wider">{item.label}</span>
                        </div>
                        {isFunnelOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                    </button>

                    {isFunnelOpen && (
                        <div className="pl-11 pr-2 space-y-1 mb-2 animate-in slide-in-from-top-2 duration-200">
                            {item.children?.map((child: any) => (
                                <button
                                    key={child.id}
                                    onClick={() => setActiveItem(child.id)}
                                    className={cn(
                                        "w-full text-left px-3 py-2 rounded-sm text-xs font-mono uppercase tracking-widest transition-colors border border-transparent",
                                        activeItem === child.id
                                            ? "text-flux-orange bg-flux-orange/10 border-flux-orange/20"
                                            : "text-gray-500 hover:text-white hover:bg-white/5"
                                    )}
                                >
                                    {child.label}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    )

    return (
        <aside className="w-64 h-screen fixed left-0 top-0 bg-flux-black border-r border-flux-border flex flex-col z-50">
            {/* LOGO AREA */}
            <div className="h-20 flex items-center px-6 border-b border-flux-border bg-flux-black/50 backdrop-blur-md">
                <div className="flex items-center gap-3">
                    <div className="w-2 h-8 bg-flux-orange glow-orange"></div>
                    <div>
                        <span className="font-display font-semibold text-xl tracking-tight uppercase block leading-none text-white">Fluxo</span>
                        <span className="text-flux-text text-[9px] tracking-[0.2em] font-mono uppercase block mt-1">Manager v2</span>
                    </div>
                </div>
            </div>

            {/* NAVIGATION AREA */}
            <nav className="flex-1 flex flex-col py-6 px-4 custom-scrollbar overflow-y-auto">
                {/* Main Items */}
                <div className="space-y-1 mb-auto">
                    {primaryMenuItems.map(renderMenuItem)}
                </div>

                {/* Secondary Items (Bottom) */}
                <div className="space-y-1 pt-6 border-t border-flux-border/30 mt-4">
                    {secondaryMenuItems.map(renderMenuItem)}
                </div>
            </nav>

            {/* USER & COMPANY SWITCHER */}
            <div className="p-4 border-t border-flux-border bg-flux-black/50">
                {/* Company Switcher */}
                <div className="relative mb-4" ref={companyMenuRef}>
                    <button
                        onClick={() => setShowCompanyMenu(!showCompanyMenu)}
                        className="w-full flex items-center justify-between p-3 rounded-sm border border-flux-border bg-neutral-900/50 hover:border-white/20 transition-colors"
                    >
                        <div className="flex items-center gap-3 overflow-hidden">
                            <div className="w-6 h-6 rounded-sm bg-flux-dark border border-flux-border flex items-center justify-center shrink-0">
                                <Building2 className="w-3 h-3 text-flux-text" />
                            </div>
                            <div className="text-left truncate">
                                <div className="text-xs text-flux-text font-mono uppercase tracking-wide">Empresa</div>
                                <div className="text-xs text-white font-medium truncate leading-tight">{selectedCompany.name}</div>
                            </div>
                        </div>
                        {showCompanyMenu ? <ChevronUp className="w-3 h-3 text-flux-text" /> : <ChevronDown className="w-3 h-3 text-flux-text" />}
                    </button>

                    {showCompanyMenu && (
                        <div className="absolute bottom-full left-0 w-full mb-2 bg-neutral-900 border border-flux-border rounded-sm shadow-xl z-50">
                            {companies.map(c => (
                                <button
                                    key={c.id}
                                    onClick={() => { setSelectedCompany(c); setShowCompanyMenu(false); }}
                                    className={cn(
                                        "w-full text-left px-4 py-3 text-xs font-mono uppercase hover:bg-white/5 transition-colors border-b border-flux-border/50 last:border-0",
                                        selectedCompany.id === c.id ? "text-flux-orange" : "text-gray-400"
                                    )}
                                >
                                    {c.name}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* User Profile */}
                <div className="flex items-center gap-3 px-3 py-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-neutral-800 to-black border border-flux-border flex items-center justify-center">
                        <User className="w-4 h-4 text-flux-text" />
                    </div>
                    <div className="flex-1 overflow-hidden">
                        <div className="text-xs text-white font-medium truncate">{user.name}</div>
                        <div className="text-[10px] text-gray-500 truncate">{user.email}</div>
                    </div>
                    <button
                        onClick={() => signOut()}
                        className="text-gray-500 hover:text-red-500 transition-colors"
                    >
                        <LogOut className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </aside>
    )
}
