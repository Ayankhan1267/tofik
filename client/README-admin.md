# Rabt Naturals Admin Dashboard

A comprehensive admin dashboard for managing Rabt Naturals e-commerce platform. Built with Next.js, React, and modern UI components.

## Features

### 🏠 Dashboard

- Analytics overview with revenue, orders, and customer metrics
- Interactive charts showing trends and performance
- Recent orders and top products
- Sales by category visualization

### 📦 Products Management

- Product listing with advanced filtering and search
- Add new products with comprehensive form
- Product variants (size, price, stock)
- Image upload with drag & drop
- Inventory tracking
- Category and subcategory management
- SEO-friendly slugs

### 🏷️ Categories Management

- Create and manage product categories
- Subcategory support
- Category status management (active/inactive)
- Bulk operations

### 🎨 Design Features

- Clean and modern UI following the Rabt Naturals brand
- Teal color scheme consistent with the main site
- Responsive design for all screen sizes
- Smooth animations and transitions
- Professional data tables with sorting and pagination
- Toast notifications for user feedback

## Tech Stack

- **Frontend:** Next.js 14, React 18
- **Styling:** Tailwind CSS with custom brand colors
- **UI Components:** Radix UI primitives
- **Charts:** Recharts
- **Notifications:** Sonner
- **Icons:** Lucide React
- **Form Handling:** Native React state management

## Pages Structure

```
/admin
├── / (Dashboard)
├── /products
│   ├── / (Product listing)
│   └── /add (Add new product)
├── /categories (Category management)
├── /orders (Order management) [TODO]
├── /customers (Customer management) [TODO]
└── /analytics (Detailed analytics) [TODO]
```

## Key Components

### Layout

- **Sidebar Navigation:** Clean sidebar with active states and sub-navigation
- **Breadcrumbs:** Dynamic breadcrumb navigation
- **Header:** Context-aware header with quick actions

### Product Management

- **Product Form:** Comprehensive form with image upload, variants, and SEO fields
- **Product Table:** Advanced table with filters, search, and bulk actions
- **Image Upload:** Drag & drop image upload with preview and primary image selection

### Dashboard Components

- **Analytics Cards:** Revenue, orders, products, and customer metrics
- **Charts:** Line charts for trends, pie charts for category distribution
- **Recent Activity:** Latest orders and top-performing products

## Responsive Design

The dashboard is fully responsive and works seamlessly across:

- Desktop computers (1200px+)
- Tablets (768px - 1199px)
- Mobile phones (320px - 767px)

## Color Scheme

The dashboard uses the Rabt Naturals brand colors:

- **Primary Teal:** #0197a6
- **Teal Variants:** From teal-50 to teal-900
- **Supporting Colors:** Gray scale for text and backgrounds
- **Status Colors:** Green for success, red for errors, yellow for warnings

## Getting Started

1. Navigate to the client directory
2. Install dependencies: `npm install`
3. Run the development server: `npm run dev`
4. Visit `http://localhost:3000/admin`

## Features Implemented

- ✅ Dashboard with analytics
- ✅ Product listing and management
- ✅ Add/Edit products with image upload
- ✅ Category management
- ✅ Responsive design
- ✅ Toast notifications
- ✅ Dynamic breadcrumbs
- ✅ Professional sidebar navigation

## TODO Features

- 🔄 Order management
- 🔄 Customer management
- 🔄 Detailed analytics page
- 🔄 User authentication
- 🔄 API integration
- 🔄 Real-time notifications
- 🔄 Export functionality
- 🔄 Bulk operations

## Admin Routes

| Route                 | Description                    |
| --------------------- | ------------------------------ |
| `/admin`              | Main dashboard with analytics  |
| `/admin/products`     | Product listing and management |
| `/admin/products/add` | Add new product form           |
| `/admin/categories`   | Category management            |

## Component Structure

```
client/
├── app/admin/
│   ├── layout.jsx (Main admin layout with sidebar)
│   ├── page.jsx (Dashboard)
│   ├── products/
│   │   ├── page.jsx (Product listing)
│   │   └── add/page.jsx (Add product form)
│   └── categories/page.jsx (Category management)
├── components/
│   ├── admin/AdminBreadcrumb.jsx
│   └── ui/ (Reusable UI components)
└── providers/ToasterProvider.jsx
```

The admin dashboard provides a solid foundation for managing the Rabt Naturals e-commerce platform with room for future enhancements and integrations.
