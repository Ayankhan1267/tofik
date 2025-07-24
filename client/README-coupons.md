# Coupons Management System

This document describes the coupons management system implemented in the admin panel.

## Features

### 1. Coupon Management

- **Create Coupons**: Create new discount coupons with various settings
- **Edit Coupons**: Modify existing coupon details
- **Delete Coupons**: Remove coupons from the system
- **Toggle Status**: Activate/deactivate coupons
- **View Details**: Detailed view of coupon information

### 2. Coupon Types

- **Percentage Discount**: Discount based on percentage (e.g., 20% OFF)
- **Fixed Amount Discount**: Fixed rupee amount discount (e.g., ₹100 OFF)

### 3. Advanced Features

- **Product Restrictions**:
    - Applicable Products: Limit coupon to specific products
    - Excluded Products: Exclude specific products from coupon
- **User Restrictions**:
    - New Users Only: Restrict to first-time customers
    - Specific Users: Limit to particular user accounts
- **Usage Limits**: Set maximum number of times coupon can be used
- **Validity Period**: Set start and expiry dates
- **Minimum Order Amount**: Require minimum cart value
- **Maximum Discount**: Cap the maximum discount amount (for percentage coupons)

### 4. Analytics

- Total coupons count
- Active coupons count
- Used coupons count
- Usage rate percentage

### 5. Filtering and Search

- Search by coupon name, code, or description
- Filter by status (active, expired, inactive)
- Filter by discount type (percentage, fixed)
- Sort by various fields (created date, expiry date, name, etc.)

## Components

### 1. `page.js` - Main Coupons Page

- Displays list of all coupons
- Provides filtering and search functionality
- Shows analytics cards
- Handles pagination
- Contains action buttons for CRUD operations

### 2. `CouponForm.jsx` - Coupon Form Component

- Handles both create and edit modes
- Form validation using Zod schema
- Product selection modal
- Real-time form validation
- Responsive design

### 3. `CouponDetails.jsx` - Coupon Details View

- Displays comprehensive coupon information
- Shows usage statistics
- Product restrictions display
- User restrictions display
- Timestamps and metadata

### 4. `useAdminCoupons.js` - Custom Hook

- Manages all coupon-related API calls
- Handles caching with React Query
- Provides mutations for CRUD operations
- Error handling and loading states

## API Endpoints

### Public Endpoints

- `POST /v1/coupons/apply` - Apply coupon to order
- `POST /v1/coupons/validate` - Validate coupon code

### Admin Endpoints

- `GET /v1/admin/coupons` - Get all coupons with filters
- `POST /v1/admin/coupons` - Create new coupon
- `GET /v1/admin/coupons/:id` - Get coupon by ID
- `PUT /v1/admin/coupons/:id` - Update coupon
- `DELETE /v1/admin/coupons/:id` - Delete coupon
- `GET /v1/admin/coupons/analytics` - Get coupon analytics

## Database Schema

The coupon model includes:

- Basic information (name, code, description)
- Discount settings (type, amount, limits)
- Validity period (start date, expiry date)
- Usage tracking (limit, used count)
- Product restrictions (applicable, excluded)
- User restrictions (new users, specific users)
- Status and timestamps

## Usage

1. **Access**: Navigate to `/admin/coupons` in the admin panel
2. **Create**: Click "Create Coupon" button to add new coupons
3. **Edit**: Click the edit icon on any coupon row
4. **View**: Click the eye icon to see detailed information
5. **Toggle**: Use the toggle button to activate/deactivate
6. **Delete**: Click the trash icon to remove coupons

## Dependencies

- React Hook Form for form management
- Zod for validation
- React Query for data fetching
- Radix UI components for UI elements
- Lucide React for icons
- Tailwind CSS for styling

## Notes

- Coupon codes are automatically converted to uppercase
- Date validation ensures expiry date is after start date
- Percentage discounts cannot exceed 100%
- Product selection supports search and multi-select
- All forms include proper error handling and validation
