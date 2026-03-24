'use client'

import { useMemo, useState } from 'react'
import { useCustomers, useCustomerDetails, useCustomerOrders, useCustomerReviews } from '@/hooks/useAdminCustomers'
import { adminCustomerService } from '@/services/adminCustomerService'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Download, Loader2 } from 'lucide-react'

// Helper function to handle CSV escaping and downloading
const exportToCsv = (filename, rows) => {
    const processRow = (row) => {
        let finalVal = '';
        for (let j = 0; j < row.length; j++) {
            let innerValue = row[j] === null || row[j] === undefined ? '' : String(row[j]);
            if (row[j] instanceof Date) {
                innerValue = row[j].toLocaleString();
            }
            let result = innerValue.replace(/"/g, '""');
            if (result.search(/("|,|\n)/g) >= 0) {
                result = '"' + result + '"';
            }
            if (j > 0) {
                finalVal += ',';
            }
            finalVal += result;
        }
        return finalVal + '\n';
    };

    let csvFile = '\uFEFF'; // UTF-8 BOM
    for (let i = 0; i < rows.length; i++) {
        csvFile += processRow(rows[i]);
    }

    const blob = new Blob([csvFile], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
};

export default function AdminCustomersPage() {
    const [page, setPage] = useState(1)
    const [limit, setLimit] = useState(20)
    const [search, setSearch] = useState('')
    const [status, setStatus] = useState('')
    const [sortBy, setSortBy] = useState('createdAt')
    const [sortOrder, setSortOrder] = useState('desc')
    const [selectedUserId, setSelectedUserId] = useState(null)
    const [isExporting, setIsExporting] = useState(false);

    const listParams = { page, limit, search, status, sortBy, sortOrder }
    const { data: listData, isLoading: listLoading } = useCustomers(listParams)

    const customers = listData?.customers || []
    const pagination = listData?.pagination || { current: 1, total: 1, count: 0, totalItems: 0 }

    const { data: detail, isLoading: detailLoading } = useCustomerDetails(selectedUserId)
    const [ordersPage, setOrdersPage] = useState(1)
    const [ordersLimit, setOrdersLimit] = useState(10)
    const [ordersStatus, setOrdersStatus] = useState('')
    const [ordersType, setOrdersType] = useState('')
    const ordersParams = { page: ordersPage, limit: ordersLimit, status: ordersStatus, type: ordersType }
    const { data: ordersData, isLoading: ordersLoading } = useCustomerOrders(selectedUserId, ordersParams)

    const [reviewsPage, setReviewsPage] = useState(1)
    const [reviewsLimit, setReviewsLimit] = useState(10)
    const [reviewsRating, setReviewsRating] = useState('')
    const reviewsParams = { page: reviewsPage, limit: reviewsLimit, rating: reviewsRating }
    const { data: reviewsData, isLoading: reviewsLoading } = useCustomerReviews(selectedUserId, reviewsParams)

    const handleSearch = (e) => {
        e.preventDefault()
        setPage(1)
    }

    const handleExport = async () => {
        setIsExporting(true);
        try {
            const filters = { search, status, sortBy, sortOrder };
            const allCustomers = await adminCustomerService.getAllCustomersForExport(filters);

            if (allCustomers.length === 0) {
                toast.info("No customers to export for the current filters.");
                return;
            }

            const headers = ['_id', 'firstName', 'lastName', 'fullName', 'phoneNumber', 'email', 'addresses', 'role', 'totalOrders', 'totalSpent', 'lastOrderDate', 'consultationBooked', 'assignedSpecialist', 'isActive', 'isDeleted', 'isPhoneVerified', 'createdAt'];
            
            const rows = [headers];
            allCustomers.forEach(customer => {
                rows.push([
                    customer._id,
                    customer.firstName || '',
                    customer.lastName || '',
                    `${customer.firstName || ''} ${customer.lastName || ''}`.trim(),
                    `="${customer.phoneNumber}"`, // Format phone number as a string for Excel
                    customer.email || '',
                    customer.addresses?.map(a => `${a.street}, ${a.city}, ${a.state} ${a.pincode}`).join(' | ') || '',
                    customer.role,
                    customer.orderStats?.totalOrders || 0,
                    customer.orderStats?.totalSpent || 0,
                    customer.orderStats?.lastOrderDate ? new Date(customer.orderStats.lastOrderDate).toISOString() : '',
                    customer.latestConsultation ? `Yes (${customer.latestConsultation.status})` : 'No',
                    customer.latestConsultation?.assignedSpecialist?.name || '—',
                    customer.isActive,
                    customer.isDeleted,
                    customer.isPhoneVerified,
                    customer.createdAt ? new Date(customer.createdAt).toISOString() : ''
                ]);
            });

            exportToCsv(`customers_${new Date().toISOString().split('T')[0]}.csv`, rows);
            toast.success(`${allCustomers.length} customers exported successfully.`);

        } catch (error) {
            console.error("Failed to export customers:", error);
            toast.error("Failed to export customers. Please try again.");
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
                    <p className="text-gray-600">Manage your customers, orders and reviews</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        onClick={handleExport}
                        disabled={isExporting}
                        variant="outline"
                    >
                        {isExporting ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                            <Download className="mr-2 h-4 w-4" />
                        )}
                        Export to CSV
                    </Button>
                </div>
            </div>
            <form
                onSubmit={handleSearch}
                className="flex items-center gap-2 flex-wrap">
                <Input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search name, email, phone"
                    className="w-64"
                />
                <Select
                    value={status}
                    onValueChange={(v) => {
                        setStatus(v === 'all' ? '' : v)
                        setPage(1)
                    }}>
                    <SelectTrigger className="w-36">
                        <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                </Select>
                <Select
                    value={sortBy}
                    onValueChange={setSortBy}>
                    <SelectTrigger className="w-40">
                        <SelectValue placeholder="Sort By" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="createdAt">Created</SelectItem>
                        <SelectItem value="firstName">First Name</SelectItem>
                        <SelectItem value="lastName">Last Name</SelectItem>
                        <SelectItem value="email">Email</SelectItem>
                    </SelectContent>
                </Select>
                <Select
                    value={sortOrder}
                    onValueChange={setSortOrder}>
                    <SelectTrigger className="w-28">
                        <SelectValue placeholder="Order" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="desc">Desc</SelectItem>
                        <SelectItem value="asc">Asc</SelectItem>
                    </SelectContent>
                </Select>
                <Button type="submit">Apply Filters</Button>
            </form>

            {/* The rest of the component remains the same */}
            <Card>
                <CardHeader>
                    <CardTitle>Customer List</CardTitle>
                    <CardDescription>All customers with order stats</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="overflow-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead>ID</TableHead>
                                    <TableHead>Email</TableHead>
                                    <TableHead>Phone</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Total Orders</TableHead>
                                    <TableHead>Total Spent</TableHead>
                                    <TableHead>Consultation</TableHead>
                                    <TableHead>Specialist</TableHead>
                                    <TableHead>Last Order</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {customers.map((c) => (
                                    <TableRow
                                        key={c._id}
                                        className={selectedUserId === c._id ? 'bg-teal-50' : ''}>
                                        <TableCell className="font-medium">{`${c.firstName || ''} ${c.lastName || ''}`.trim() || '—'}</TableCell>
                                        <TableCell>
                                            <code className="text-[10px] bg-gray-100 px-1 py-0.5 rounded text-gray-600">
                                                {c._id}
                                            </code>
                                        </TableCell>
                                        <TableCell>{c.email || '—'}</TableCell>
                                        <TableCell>{c.phoneNumber || '—'}</TableCell>
                                        <TableCell className="capitalize">{c.isActive ? 'active' : 'inactive'}</TableCell>
                                        <TableCell>{c.orderStats?.totalOrders || 0}</TableCell>
                                        <TableCell>₹{c.orderStats?.totalSpent?.toLocaleString?.() || c.orderStats?.totalSpent || 0}</TableCell>
                                        <TableCell>
                                            {c.latestConsultation ? (
                                                <span className="flex items-center gap-1.5">
                                                    Yes 
                                                    <span className="text-[10px] text-gray-500 font-medium px-1.5 py-0.5 rounded-full bg-gray-100 uppercase">
                                                        {c.latestConsultation.status}
                                                    </span>
                                                </span>
                                            ) : 'No'}
                                        </TableCell>
                                        <TableCell>{c.latestConsultation?.assignedSpecialist?.name || '—'}</TableCell>
                                        <TableCell>
                                            {c.orderStats?.lastOrderDate ? new Date(c.orderStats.lastOrderDate).toLocaleString() : '—'}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Button
                                                    variant={selectedUserId === c._id ? 'default' : 'outline'}
                                                    size="sm"
                                                    onClick={() => setSelectedUserId(c._id)}>
                                                    View
                                                </Button>
                                                {c.latestConsultation && (
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="border-teal-600 text-teal-600 hover:bg-teal-50"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            window.open(`/admin/consultations/${c.latestConsultation._id}`, '_blank');
                                                        }}>
                                                        Skin Profile
                                                    </Button>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                    <div className="mt-4 flex items-center justify-between">
                        <div className="text-sm text-gray-600">{`Showing ${customers.length} of ${pagination.totalItems || 0}`}</div>
                        <div className="flex items-center gap-2">
                            <div className="flex items-center space-x-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                                    disabled={(pagination.current || 1) <= 1}>
                                    Previous
                                </Button>
                                <span className="text-sm text-gray-600">
                                    Page {pagination.current || 1} of {pagination.total || 1}
                                </span>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setPage((p) => (p < (pagination.total || 1) ? p + 1 : p))}
                                    disabled={(pagination.current || 1) >= (pagination.total || 1)}>
                                    Next
                                </Button>
                            </div>
                            <Select
                                value={String(limit)}
                                onValueChange={(v) => {
                                    setLimit(Number(v))
                                    setPage(1)
                                }}>
                                <SelectTrigger className="w-24">
                                    <SelectValue placeholder="Limit" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="10">10</SelectItem>
                                    <SelectItem value="20">20</SelectItem>
                                    <SelectItem value="50">50</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {selectedUserId && (
                <Card>
                    <CardHeader>
                        <CardTitle>Customer Details</CardTitle>
                        <CardDescription>Full profile, order distribution and reviews</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {detailLoading ? (
                            <div className="py-8 text-center text-gray-600">Loading details...</div>
                        ) : detail ? (
                            <Tabs defaultValue="profile">
                                <TabsList>
                                    <TabsTrigger value="profile">Profile</TabsTrigger>
                                    <TabsTrigger value="orders">Orders</TabsTrigger>
                                    <TabsTrigger value="reviews">Reviews</TabsTrigger>
                                </TabsList>

                                <TabsContent
                                    value="profile"
                                    className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div className="p-4 bg-gray-50 rounded-lg">
                                            <p className="text-sm text-gray-500">Name</p>
                                            <p className="font-semibold">{`${detail.firstName || ''} ${detail.lastName || ''}`.trim() || '—'}</p>
                                        </div>
                                        <div className="p-4 bg-gray-50 rounded-lg">
                                            <p className="text-sm text-gray-500">Phone</p>
                                            <p className="font-semibold">{detail.phoneNumber || '—'}</p>
                                        </div>
                                        <div className="p-4 bg-gray-50 rounded-lg">
                                            <p className="text-sm text-gray-500">Email</p>
                                            <p className="font-semibold">{detail.email || '—'}</p>
                                        </div>
                                        <div className="p-4 bg-gray-50 rounded-lg">
                                            <p className="text-sm text-gray-500">Status</p>
                                            <p className="font-semibold capitalize">{detail.isActive ? 'active' : 'inactive'}</p>
                                        </div>
                                        <div className="p-4 bg-gray-50 rounded-lg">
                                            <p className="text-sm text-gray-500">Role</p>
                                            <p className="font-semibold capitalize">{detail.role}</p>
                                        </div>
                                        <div className="p-4 bg-gray-50 rounded-lg">
                                            <p className="text-sm text-gray-500">Created</p>
                                            <p className="font-semibold">{detail.createdAt ? new Date(detail.createdAt).toLocaleString() : '—'}</p>
                                        </div>
                                        <div className="p-4 bg-gray-50 rounded-lg">
                                            <p className="text-sm text-gray-500">Last Login</p>
                                            <p className="font-semibold">
                                                {detail.lastLoginAt ? new Date(detail.lastLoginAt).toLocaleString() : '—'}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div className="p-4 bg-gray-50 rounded-lg">
                                            <p className="text-sm text-gray-500">Total Orders</p>
                                            <p className="font-semibold">{detail.orderStats?.totalOrders || 0}</p>
                                        </div>
                                        <div className="p-4 bg-gray-50 rounded-lg">
                                            <p className="text-sm text-gray-500">Total Spent</p>
                                            <p className="font-semibold">
                                                ₹{detail.orderStats?.totalSpent?.toLocaleString?.() || detail.orderStats?.totalSpent || 0}
                                            </p>
                                        </div>
                                        <div className="p-4 bg-gray-50 rounded-lg">
                                            <p className="text-sm text-gray-500">Avg Order Value</p>
                                            <p className="font-semibold">
                                                ₹
                                                {detail.orderStats?.averageOrderValue?.toFixed?.(0) ||
                                                    Math.round(detail.orderStats?.averageOrderValue || 0)}
                                            </p>
                                        </div>
                                        <div className="p-4 bg-gray-50 rounded-lg">
                                            <p className="text-sm text-gray-500">First Order</p>
                                            <p className="font-semibold">
                                                {detail.orderStats?.firstOrderDate
                                                    ? new Date(detail.orderStats.firstOrderDate).toLocaleString()
                                                    : '—'}
                                            </p>
                                        </div>
                                        <div className="p-4 bg-gray-50 rounded-lg">
                                            <p className="text-sm text-gray-500">Last Order</p>
                                            <p className="font-semibold">
                                                {detail.orderStats?.lastOrderDate ? new Date(detail.orderStats.lastOrderDate).toLocaleString() : '—'}
                                            </p>
                                        </div>
                                        <div className="p-4 bg-gray-50 rounded-lg">
                                            <p className="text-sm text-gray-500">Total Reviews</p>
                                            <p className="font-semibold">{detail.totalReviews || 0}</p>
                                        </div>
                                    </div>

                                    <div className="mt-4">
                                        <p className="text-sm text-gray-600 mb-2">Status Breakdown</p>
                                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2">
                                            {detail.statusBreakdown?.map((s) => (
                                                <div
                                                    key={s._id}
                                                    className="p-3 rounded bg-gray-50">
                                                    <div className="text-xs text-gray-500 capitalize">{s._id}</div>
                                                    <div className="font-semibold">{s.count}</div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="mt-4">
                                        <p className="text-sm text-gray-600 mb-2">Subscription</p>
                                        <div className="p-3 rounded bg-gray-50">
                                            <div className="text-sm">
                                                Active: <span className="font-semibold">{detail.hasActiveSubscription ? 'Yes' : 'No'}</span>
                                            </div>
                                            {detail.subscriptionDetails && (
                                                <pre className="mt-2 text-xs bg-white p-2 rounded border overflow-auto">
                                                    {JSON.stringify(detail.subscriptionDetails, null, 2)}
                                                </pre>
                                            )}
                                        </div>
                                    </div>
                                </TabsContent>

                                <TabsContent value="orders">
                                    <div className="flex items-center gap-2 mb-3">
                                        <Select
                                            value={ordersStatus}
                                            onValueChange={(v) => {
                                                setOrdersStatus(v === 'all' ? '' : v)
                                                setOrdersPage(1)
                                            }}>
                                            <SelectTrigger className="w-40">
                                                <SelectValue placeholder="Status" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">All Status</SelectItem>
                                                <SelectItem value="pending">Pending</SelectItem>
                                                <SelectItem value="confirmed">Confirmed</SelectItem>
                                                <SelectItem value="processing">Processing</SelectItem>
                                                <SelectItem value="shipped">Shipped</SelectItem>
                                                <SelectItem value="delivered">Delivered</SelectItem>
                                                <SelectItem value="cancelled">Cancelled</SelectItem>
                                                <SelectItem value="refunded">Refunded</SelectItem>
                                                <SelectItem value="returned">Returned</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <Select
                                            value={ordersType}
                                            onValueChange={(v) => {
                                                setOrdersType(v === 'all' ? '' : v)
                                                setOrdersPage(1)
                                            }}>
                                            <SelectTrigger className="w-40">
                                                <SelectValue placeholder="Type" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">All Types</SelectItem>
                                                <SelectItem value="subscription">Subscription</SelectItem>
                                                <SelectItem value="one_time">One Time</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <Select
                                            value={String(ordersLimit)}
                                            onValueChange={(v) => {
                                                setOrdersLimit(Number(v))
                                                setOrdersPage(1)
                                            }}>
                                            <SelectTrigger className="w-28">
                                                <SelectValue placeholder="Per page" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="10">10</SelectItem>
                                                <SelectItem value="20">20</SelectItem>
                                                <SelectItem value="50">50</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    {ordersLoading ? (
                                        <div className="py-6 text-center text-gray-600">Loading orders...</div>
                                    ) : (
                                        <div className="overflow-auto">
                                            <Table>
                                                <TableHeader>
                                                    <TableRow>
                                                        <TableHead>Order</TableHead>
                                                        <TableHead>Status</TableHead>
                                                        <TableHead>Type</TableHead>
                                                        <TableHead>Total</TableHead>
                                                        <TableHead>Created</TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {ordersData?.orders?.map((o) => (
                                                        <TableRow key={o._id}>
                                                            <TableCell>{o.orderNumber}</TableCell>
                                                            <TableCell className="capitalize">{o.status}</TableCell>
                                                            <TableCell className="capitalize">{o.type || 'one_time'}</TableCell>
                                                            <TableCell>₹{o.pricing?.total?.toLocaleString?.() || o.pricing?.total || 0}</TableCell>
                                                            <TableCell>{o.createdAt ? new Date(o.createdAt).toLocaleString() : '—'}</TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                            <div className="mt-3 flex items-center justify-between">
                                                <div className="text-sm text-gray-600">{`Showing ${ordersData?.orders?.length || 0} of ${ordersData?.pagination?.totalItems || 0}`}</div>
                                                <div className="flex items-center space-x-2">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => setOrdersPage((p) => Math.max(1, p - 1))}
                                                        disabled={(ordersData?.pagination?.current || 1) <= 1}>
                                                        Previous
                                                    </Button>
                                                    <span className="text-sm text-gray-600">
                                                        Page {ordersData?.pagination?.current || 1} of {ordersData?.pagination?.total || 1}
                                                    </span>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => setOrdersPage((p) => (p < (ordersData?.pagination?.total || 1) ? p + 1 : p))}
                                                        disabled={(ordersData?.pagination?.current || 1) >= (ordersData?.pagination?.total || 1)}>
                                                        Next
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </TabsContent>

                                <TabsContent value="reviews">
                                    <div className="flex items-center gap-2 mb-3">
                                        <Select
                                            value={reviewsRating}
                                            onValueChange={(v) => {
                                                setReviewsRating(v === 'all' ? '' : v)
                                                setReviewsPage(1)
                                            }}>
                                            <SelectTrigger className="w-40">
                                                <SelectValue placeholder="Rating" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">All Ratings</SelectItem>
                                                <SelectItem value="1">1 Star</SelectItem>
                                                <SelectItem value="2">2 Star</SelectItem>
                                                <SelectItem value="3">3 Star</SelectItem>
                                                <SelectItem value="4">4 Star</SelectItem>
                                                <SelectItem value="5">5 Star</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <Select
                                            value={String(reviewsLimit)}
                                            onValueChange={(v) => {
                                                setReviewsLimit(Number(v))
                                                setReviewsPage(1)
                                            }}>
                                            <SelectTrigger className="w-28">
                                                <SelectValue placeholder="Per page" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="10">10</SelectItem>
                                                <SelectItem value="20">20</SelectItem>
                                                <SelectItem value="50">50</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    {reviewsLoading ? (
                                        <div className="py-6 text-center text-gray-600">Loading reviews...</div>
                                    ) : (
                                        <div className="overflow-auto">
                                            <Table>
                                                <TableHeader>
                                                    <TableRow>
                                                        <TableHead>Product</TableHead>
                                                        <TableHead>Rating</TableHead>
                                                        <TableHead>Comment</TableHead>
                                                        <TableHead>Created</TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {reviewsData?.reviews?.map((r) => (
                                                        <TableRow key={r._id}>
                                                            <TableCell className="max-w-75 truncate">{r.productId?.name || '—'}</TableCell>
                                                            <TableCell>{r.rating}</TableCell>
                                                            <TableCell className="max-w-125 truncate">{r.comment || '—'}</TableCell>
                                                            <TableCell>{r.createdAt ? new Date(r.createdAt).toLocaleString() : '—'}</TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                            <div className="mt-3 flex items-center justify-between">
                                                <div className="text-sm text-gray-600">{`Showing ${reviewsData?.reviews?.length || 0} of ${reviewsData?.pagination?.totalItems || 0}`}</div>
                                                <div className="flex items-center space-x-2">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => setReviewsPage((p) => Math.max(1, p - 1))}
                                                        disabled={(reviewsData?.pagination?.current || 1) <= 1}>
                                                        Previous
                                                    </Button>
                                                    <span className="text-sm text-gray-600">
                                                        Page {reviewsData?.pagination?.current || 1} of {reviewsData?.pagination?.total || 1}
                                                    </span>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => setReviewsPage((p) => (p < (reviewsData?.pagination?.total || 1) ? p + 1 : p))}
                                                        disabled={(reviewsData?.pagination?.current || 1) >= (reviewsData?.pagination?.total || 1)}>
                                                        Next
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </TabsContent>
                            </Tabs>
                        ) : (
                            <div className="py-6 text-center text-gray-600">Select a customer to view details</div>
                        )}
                    </CardContent>
                </Card>
            )}
        </div>
    )
}
