'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Home, Store, Truck, User, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/products', label: 'Shop By', icon: Store },
    { href: '/profile/orders', label: 'Track Order', icon: Truck },
    { href: '/profile/account', label: 'Profile', icon: User }
]

const BottomNavigationBar = () => {
    const pathname = usePathname()

    return (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 px-4 pb-4">
            <div className="relative">
                {/* Glass Background Navbar */}
                <div className="w-full h-20 bg-white/30 backdrop-blur-md rounded-full shadow-lg border border-white/20">
                    <div className="grid h-full grid-cols-5 items-center">
                        {/* Left items (2) */}
                        {navItems.slice(0, 2).map((item, index) => {
                            const Icon = item.icon
                            const isActive = (item.href === '/' && pathname === item.href) || (item.href !== '/' && pathname.startsWith(item.href))

                            return (
                                <Link
                                    key={index}
                                    href={item.href}
                                    className="inline-flex flex-col items-center justify-center px-2 hover:bg-white/10 group transition-all">
                                    <Icon
                                        className={cn('w-6 h-6 mb-1 text-gray-600 group-hover:text-primary', {
                                            'text-white bg-primary rounded-full p-2 w-8 h-8': isActive
                                        })}
                                    />
                                    <span className={cn('text-[10px] text-gray-600 group-hover:text-primary text-center', { 'text-primary font-semibold': isActive })}>
                                        {item.label}
                                    </span>
                                </Link>
                            )
                        })}

                        {/* Center - Know Your Skin */}
                        <div className="flex justify-center">
                            <Link
                                href="/skin-analysis"
                                className="flex flex-col items-center justify-center -mt-12 group">
                                <div className="w-16 h-16 bg-primary rounded-full shadow-lg border-4 border-white flex items-center justify-center hover:bg-primary/90 transition-all">
                                    <Sparkles className="w-8 h-8 text-white" />
                                </div>
                                <span className="text-[10px] text-gray-600 mt-1 text-center">Know Your Skin</span>
                            </Link>
                        </div>

                        {/* Right items (2) */}
                        {navItems.slice(2, 4).map((item, index) => {
                            const Icon = item.icon
                            const isActive = (item.href === '/' && pathname === item.href) || (item.href !== '/' && pathname.startsWith(item.href))

                            return (
                                <Link
                                    key={index + 2}
                                    href={item.href}
                                    className="inline-flex flex-col items-center justify-center px-2 hover:bg-white/10 group transition-all">
                                    <Icon
                                        className={cn('w-6 h-6 mb-1 text-gray-600 group-hover:text-primary', {
                                            'text-white bg-primary rounded-full p-2 w-8 h-8': isActive
                                        })}
                                    />
                                    <span className={cn('text-[10px] whitespace-nowrap text-gray-600 group-hover:text-primary text-center', { 'text-primary font-semibold': isActive })}>
                                        {item.label}
                                    </span>
                                </Link>
                            )
                        })}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default BottomNavigationBar
