'use client'

import React from 'react'
import { usePathname } from 'next/navigation'
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb'
import { Home, Package, FolderTree, ShoppingCart, Users, BarChart3, Plus, Edit } from 'lucide-react'

const breadcrumbMap = {
    '/admin': { label: 'Dashboard', icon: Home },
    '/admin/products': { label: 'Products', icon: Package },
    '/admin/products/add': { label: 'Add Product', icon: Plus, parent: '/admin/products' },
    '/admin/products/edit': { label: 'Edit Product', icon: Edit, parent: '/admin/products' },
    '/admin/categories': { label: 'Categories', icon: FolderTree },
    '/admin/orders': { label: 'Orders', icon: ShoppingCart },
    '/admin/customers': { label: 'Customers', icon: Users },
    '/admin/analytics': { label: 'Analytics', icon: BarChart3 }
}

export function AdminBreadcrumb() {
    const pathname = usePathname()

    const generateBreadcrumbs = () => {
        const pathSegments = pathname.split('/').filter(Boolean)
        const breadcrumbs = []

        // Always start with Admin
        breadcrumbs.push({
            href: '/admin',
            label: 'Admin',
            icon: Home,
            isLast: pathname === '/admin'
        })

        if (pathname === '/admin') {
            return breadcrumbs
        }

        // Handle dynamic routes like /admin/products/edit/[id]
        let currentPath = '/admin'
        for (let i = 1; i < pathSegments.length; i++) {
            currentPath += `/${pathSegments[i]}`
            const isLast = i === pathSegments.length - 1

            // Check if this is an ID segment (typically the last segment if it's not in our map)
            if (!breadcrumbMap[currentPath] && isLast && breadcrumbMap[currentPath.substring(0, currentPath.lastIndexOf('/'))]) {
                // This looks like an ID, skip it for breadcrumb display
                continue
            }

            // For edit routes, use the edit mapping
            if (currentPath.includes('/edit/') || currentPath.endsWith('/edit')) {
                const parentPath = currentPath.includes('/edit/')
                    ? currentPath.split('/edit/')[0]
                    : currentPath.substring(0, currentPath.lastIndexOf('/edit'))

                const editPath = parentPath + '/edit'
                const config = breadcrumbMap[editPath] || breadcrumbMap[parentPath]

                if (config) {
                    breadcrumbs.push({
                        href: isLast ? null : currentPath,
                        label: config.label,
                        icon: config.icon,
                        isLast
                    })
                }
                continue
            }

            const config = breadcrumbMap[currentPath]
            if (config) {
                breadcrumbs.push({
                    href: isLast ? null : currentPath,
                    label: config.label,
                    icon: config.icon,
                    isLast
                })
            } else {
                // Fallback for unmapped routes
                breadcrumbs.push({
                    href: isLast ? null : currentPath,
                    label: pathSegments[i].charAt(0).toUpperCase() + pathSegments[i].slice(1),
                    isLast
                })
            }
        }

        return breadcrumbs
    }

    const breadcrumbs = generateBreadcrumbs()

    return (
        <Breadcrumb>
            <BreadcrumbList>
                {breadcrumbs.map((crumb, index) => (
                    <div key={crumb.href || crumb.label}>
                        <BreadcrumbItem>
                            {crumb.isLast ? (
                                <BreadcrumbPage className="flex items-center gap-2">
                                    {crumb.icon && <crumb.icon className="w-4 h-4" />}
                                    {crumb.label}
                                </BreadcrumbPage>
                            ) : (
                                <BreadcrumbLink
                                    href={crumb.href}
                                    className="flex items-center gap-2 hover:text-teal-600">
                                    {crumb.icon && <crumb.icon className="w-4 h-4" />}
                                    {crumb.label}
                                </BreadcrumbLink>
                            )}
                        </BreadcrumbItem>
                        {!crumb.isLast && <BreadcrumbSeparator key={`separator-${index}`} />}
                    </div>
                ))}
            </BreadcrumbList>
        </Breadcrumb>
    )
}
