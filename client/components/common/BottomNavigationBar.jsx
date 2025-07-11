'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Home, Store, Truck, User } from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/products', label: 'Shop By', icon: Store },
    { href: '/profile/orders', label: 'Track Order', icon: Truck },
    { href: '/profile', label: 'Profile', icon: User }
]

const BottomNavigationBar = () => {
    const pathname = usePathname()
    const router = useRouter()

    return (
        <div className="md:hidden fixed bottom-0 left-0 z-50 w-full h-20 bg-white border-t border-gray-200 rounded-t-4xl shadow-lg">
            <div className="grid h-full max-w-lg grid-cols-4 mx-auto">
                {navItems.map((item, index) => {
                    const Icon = item.icon
                    const isActive = (item.href === '/' && pathname === item.href) || (item.href !== '/' && pathname.startsWith(item.href))

                    return (
                        <Link
                            key={index}
                            href={item.href}
                            className="inline-flex flex-col items-center justify-center px-2 hover:bg-gray-50 group">
                            <Icon
                                className={cn('w-6 h-6 mb-1 text-gray-500 group-hover:text-primary', {
                                    'text-white bg-primary rounded-full p-2 w-8 h-8': isActive
                                })}
                            />
                            <span className={cn('text-sm text-gray-500 group-hover:text-primary text-center', { 'text-primary': isActive })}>
                                {item.label}
                            </span>
                        </Link>
                    )
                })}
            </div>
        </div>
    )
}

export default BottomNavigationBar
