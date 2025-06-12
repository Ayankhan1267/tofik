## 📘 Order API Payload Documentation

### ✅ **Top-Level Fields (Create Order)**

| Field           | Type            | Required | Description                                          |
| --------------- | --------------- | -------- | ---------------------------------------------------- |
| `items`         | `array[object]` | ✅        | Products to order (min 1, max 10 items)             |
| `type`          | `string`        | ✅        | Order type: `one_time`, `subscription`               |
| `subscription`  | `object`        | ❌        | Required for subscription orders                     |
| `shippingAddress` | `object`      | ✅        | Delivery address details                             |
| `couponCode`    | `string`        | ❌        | Discount coupon code (3-20 characters)              |
| `paymentMethod` | `string`        | ❌        | Payment method: `razorpay`, `cod` (default: razorpay)|
| `notes`         | `object`        | ❌        | Customer notes for the order                         |

**Notes:**
- Order type determines pricing and delivery schedule
- Subscription orders require subscription object
- Payment method defaults to Razorpay if not specified
- Customer notes are optional but helpful for fulfillment

---

### 🛒 **Order Items**

| Field       | Type     | Required | Description                              |
| ----------- | -------- | -------- | ---------------------------------------- |
| `productId` | `string` | ✅        | Valid MongoDB ObjectId of product        |
| `variantId` | `string` | ✅        | Valid MongoDB ObjectId of product variant|
| `quantity`  | `number` | ✅        | Quantity to order (min 1, max 10)       |

**Notes:**
- Product and variant must exist and be active
- Variant must belong to the specified product
- Quantity checked against available stock
- Maximum 10 items per order to prevent cart abandonment

---

### 🔄 **Subscription Details**

| Field      | Type     | Required | Description                                   |
| ---------- | -------- | -------- | --------------------------------------------- |
| `interval` | `string` | ✅        | Delivery frequency: `weekly`, `bi-weekly`, `monthly`, `quarterly` |
| `discount` | `number` | ❌        | Additional subscription discount (0-100%)    |

**Notes:**
- Only required when order type is `subscription`
- Interval determines next delivery date calculation
- Discount is additional to product and coupon discounts
- First delivery follows normal order flow

---

### 🏠 **Shipping Address**

| Field                | Type      | Required | Description                                |
| -------------------- | --------- | -------- | ------------------------------------------ |
| `useExisting`        | `boolean` | ✅        | Use saved address vs new address           |
| `addressId`          | `string`  | ❌        | Required if useExisting is true            |
| `street`             | `string`  | ❌        | Street address (required for new address) |
| `city`               | `string`  | ❌        | City name (required for new address)      |
| `state`              | `string`  | ❌        | State name (required for new address)     |
| `pincode`            | `string`  | ❌        | 6-digit pincode (required for new address)|
| `country`            | `string`  | ❌        | Country name (default: India)             |
| `contactName`        | `string`  | ❌        | Recipient name (required for new address) |
| `contactPhone`       | `string`  | ❌        | Contact number (required for new address) |
| `deliveryInstructions` | `string` | ❌       | Special delivery notes (max 500 chars)    |
| `landmark`           | `string`  | ❌        | Nearby landmark (max 200 chars)           |
| `additionalInfo`     | `object`  | ❌        | Extra info for existing addresses          |

**Additional Info Object (for existing addresses):**
| Field                | Type     | Description                     |
| -------------------- | -------- | ------------------------------- |
| `contactName`        | `string` | Override contact name           |
| `contactPhone`       | `string` | Override contact phone          |
| `deliveryInstructions` | `string` | Special delivery instructions |
| `landmark`           | `string` | Additional landmark info        |

**Notes:**
- If useExisting is true, addressId must be valid user address
- New addresses require all mandatory fields
- Pincode format: exactly 6 digits
- Phone format: international format supported

---

### 💬 **Order Notes**

| Field      | Type     | Required | Description                        |
| ---------- | -------- | -------- | ---------------------------------- |
| `customer` | `string` | ❌        | Customer notes (max 500 chars)    |

**Notes:**
- Customer notes visible to fulfillment team
- Helps with special handling requirements
- Examples: "Handle with care", "Gift wrapping required"

---

### 💳 **Payment Verification**

| Field               | Type     | Required | Description                     |
| ------------------- | -------- | -------- | ------------------------------- |
| `orderId`           | `string` | ✅        | Order ID from create order API  |
| `razorpayPaymentId` | `string` | ✅        | Payment ID from Razorpay        |
| `razorpaySignature` | `string` | ✅        | Signature from Razorpay         |

**Notes:**
- Used to verify Razorpay payment completion
- Signature verified using Razorpay webhook validation
- Order status updated to confirmed on successful verification
- Stock reduced and coupon usage incremented after verification

---

### 📋 **Query Parameters (User Orders)**

#### **GET /orders**
| Parameter | Type     | Default | Description                            |
| --------- | -------- | ------- | -------------------------------------- |
| `page`    | `string` | `"1"`   | Page number for pagination             |
| `limit`   | `string` | `"10"`  | Items per page (1-50)                 |
| `status`  | `string` | -       | Filter by status: `pending`, `confirmed`, `shipped`, `delivered`, `cancelled` |
| `type`    | `string` | -       | Filter by type: `one_time`, `subscription` |

#### **GET /subscriptions**
| Parameter | Type     | Default | Description                            |
| --------- | -------- | ------- | -------------------------------------- |
| `page`    | `string` | `"1"`   | Page number for pagination             |
| `limit`   | `string` | `"10"`  | Items per page (1-50)                 |
| `status`  | `string` | `"all"` | Filter by status: `active`, `paused`, `all` |

---

### 🔧 **Admin Query Parameters**

#### **GET /admin/orders**
| Parameter       | Type     | Default      | Description                            |
| --------------- | -------- | ------------ | -------------------------------------- |
| `page`          | `string` | `"1"`        | Page number for pagination             |
| `limit`         | `string` | `"20"`       | Items per page (1-100)                |
| `status`        | `string` | -            | Filter by order status                 |
| `type`          | `string` | -            | Filter by order type                   |
| `paymentStatus` | `string` | -            | Filter by payment status: `pending`, `success`, `failed`, `refunded` |
| `search`        | `string` | -            | Search in order number, customer name, phone |
| `sortBy`        | `string` | `"createdAt"`| Sort field: `createdAt`, `orderNumber`, `total`, `status` |
| `sortOrder`     | `string` | `"desc"`     | Sort direction: `asc` or `desc`        |
| `startDate`     | `string` | -            | Filter orders from date (ISO format)   |
| `endDate`       | `string` | -            | Filter orders to date (ISO format)     |

#### **GET /admin/subscriptions**
| Parameter   | Type     | Default      | Description                            |
| ----------- | -------- | ------------ | -------------------------------------- |
| `page`      | `string` | `"1"`        | Page number for pagination             |
| `limit`     | `string` | `"20"`       | Items per page (1-100)                |
| `status`    | `string` | `"all"`      | Filter by status: `active`, `paused`, `all` |
| `search`    | `string` | -            | Search in order number, customer name  |
| `sortBy`    | `string` | `"createdAt"`| Sort field: `createdAt`, `nextDeliveryDate`, `deliveryCount` |
| `sortOrder` | `string` | `"desc"`     | Sort direction: `asc` or `desc`        |

---

### 🛠️ **Admin Update Payloads**

#### **Update Order Status**
| Field    | Type     | Required | Description                     |
| -------- | -------- | -------- | ------------------------------- |
| `status` | `string` | ✅        | New status: `pending`, `confirmed`, `processing`, `shipped`, `delivered`, `cancelled` |
| `notes`  | `string` | ❌        | Internal notes (max 1000 chars)|

#### **Update Shipping Details**
| Field                 | Type     | Required | Description                          |
| --------------------- | -------- | -------- | ------------------------------------ |
| `trackingNumber`      | `string` | ❌        | Courier tracking number (max 100 chars) |
| `carrier`             | `string` | ❌        | Shipping carrier name (max 100 chars)   |
| `estimatedDeliveryDate` | `string` | ❌      | Expected delivery date (ISO format)     |

#### **Cancel Order (Admin)**
| Field           | Type      | Required | Description                        |
| --------------- | --------- | -------- | ---------------------------------- |
| `reason`        | `string`  | ✅        | Cancellation reason (max 500 chars)|
| `processRefund` | `boolean` | ❌        | Auto-process refund (default: false)|

#### **Process Refund**
| Field          | Type     | Required | Description                         |
| -------------- | -------- | -------- | ----------------------------------- |
| `refundAmount` | `number` | ❌        | Refund amount (default: full amount)|
| `reason`       | `string` | ✅        | Refund reason (max 500 chars)      |
| `refundId`     | `string` | ❌        | External refund reference ID        |

#### **Bulk Update Orders**
| Field      | Type            | Required | Description                           |
| ---------- | --------------- | -------- | ------------------------------------- |
| `orderIds` | `array[string]` | ✅        | Array of order IDs (max 100)         |
| `updates`  | `object`        | ✅        | Fields to update                      |

**Supported Bulk Update Fields:**
| Field              | Type     | Description                    |
| ------------------ | -------- | ------------------------------ |
| `status`           | `string` | Update order status            |
| `notes.internal`   | `string` | Update internal notes          |

---

### 🛒 **Order States & Transitions**

#### **Order Status Flow**
```
pending → confirmed → processing → shipped → delivered
    ↓         ↓           ↓
cancelled cancelled  cancelled
```

#### **Payment Status Flow**
```
pending → success
    ↓
  failed → pending (retry)
    
success → partial_refund → refunded
```

#### **Subscription Status Flow**
```
active → paused → active
   ↓
cancelled (permanent)
```

---

### 💰 **Pricing Calculation**

#### **Order Total Calculation**
```
Subtotal = Sum of (item.price.final × item.quantity)
Subscription Discount = Subtotal × subscription.discount%
Coupon Discount = Applied coupon discount
Shipping Charges = Free if subtotal ≥ 400, else ₹50
Taxes = 0 (currently not implemented)
Total = Subtotal - Subscription Discount - Coupon Discount + Shipping Charges
```

#### **Subscription Discount Logic**
- Applied only to subscription orders
- Calculated on subtotal after product discounts
- Additional to coupon discounts
- Discount percentage from product subscription settings

---

### 📅 **Subscription Delivery Schedule**

#### **Interval Mapping**
| Interval     | Days | Next Delivery Calculation |
| ------------ | ---- | -------------------------- |
| `weekly`     | 7    | Current date + 7 days      |
| `bi-weekly`  | 14   | Current date + 14 days     |
| `monthly`    | 30   | Current date + 30 days     |
| `quarterly`  | 90   | Current date + 90 days     |

#### **Subscription Lifecycle**
1. **First Order**: Normal order flow with subscription flag
2. **Delivery Scheduling**: Next delivery date calculated
3. **Recurring Orders**: Auto-created based on schedule
4. **Pause/Resume**: User can pause/resume anytime
5. **Modification**: Users can change products/frequency

---

### 🚫 **Business Rules & Validations**

#### **Order Creation Rules**
- Minimum order value: No minimum
- Maximum items per order: 10
- Stock validation: Must have sufficient stock
- Product status: Only active products can be ordered
- Variant validation: Variant must belong to product

#### **Coupon Application Rules**
- One coupon per order
- Coupon must be active and within validity period
- Usage limit validation
- Minimum order amount validation
- Product applicability checks
- User eligibility checks (new user only, specific users)

#### **Subscription Rules**
- Only subscription-enabled products allowed
- Minimum subscription period: 1 month
- Pause duration: No limit
- Modification: Allowed until next delivery
- Cancellation: Allowed anytime with current order completion

#### **Cancellation Rules**
- **User**: Can cancel if status is `pending`, `confirmed`, or `processing`
- **Admin**: Can cancel anytime before delivery
- **Refund**: Automatic for paid orders if cancelled before shipping
- **Stock**: Restored to inventory on cancellation

---

### ⚠️ **Common Error Responses**

#### **Product Not Found**
```json
{
  "success": false,
  "message": "Product not found",
  "statusCode": 404
}
```

#### **Insufficient Stock**
```json
{
  "success": false,
  "message": "Insufficient stock available",
  "statusCode": 400
}
```

#### **Invalid Coupon**
```json
{
  "success": false,
  "message": "Invalid or expired coupon code",
  "statusCode": 400
}
```

#### **Address Not Found**
```json
{
  "success": false,
  "message": "Address not found",
  "statusCode": 404
}
```

#### **Payment Verification Failed**
```json
{
  "success": false,
  "message": "Payment verification failed",
  "statusCode": 400
}
```

#### **Order Cannot Be Cancelled**
```json
{
  "success": false,
  "message": "Order cannot be cancelled in current status",
  "statusCode": 400
}
```

#### **Unauthorized Access**
```json
{
  "success": false,
  "message": "Unauthorized access",
  "statusCode": 401
}
```

#### **Order Not Found**
```json
{
  "success": false,
  "message": "Order not found",
  "statusCode": 404
}
```

---

### 📊 **Response Formats**

#### **Successful Order Creation**
```json
{
  "success": true,
  "message": "The resource has been created successfully",
  "data": {
    "order": {
      "id": "60f7b3b4e1b2c3d4e5f6g7h8",
      "orderNumber": "ORD1623456789123",
      "total": 799,
      "currency": "INR"
    },
    "razorpayOrder": {
      "id": "order_HgfhIxVzJKtAHg",
      "amount": 79900,
      "currency": "INR",
      "status": "created"
    }
  }
}
```

#### **Order List Response**
```json
{
  "success": true,
  "message": "The operation has been successful",
  "data": {
    "orders": [...],
    "pagination": {
      "current": 1,
      "total": 5,
      "count": 10,
      "totalItems": 42
    }
  }
}
```

#### **Order Analytics Response**
```json
{
  "success": true,
  "message": "Analytics data generated successfully",
  "data": {
    "orderSummary": {
      "total": 1250,
      "pending": 23,
      "confirmed": 156,
      "shipped": 89,
      "delivered": 967,
      "cancelled": 15
    },
    "revenue": {
      "total": 2456789,
      "averageOrderValue": 1965.43
    },
    "orderTypes": {
      "subscription": 234,
      "oneTime": 1016
    },
    "topProducts": [...],
    "dailyStats": [...]
  }
}
```

---

### 🔐 **Authentication & Authorization**

#### **User Endpoints**
- **Authentication**: Bearer token required
- **Authorization**: User can only access their own orders
- **Token Validation**: JWT token validation on every request

#### **Admin Endpoints**
- **Authentication**: Bearer token required
- **Authorization**: Admin role required
- **Permissions**: Full access to all orders and operations

#### **Public Endpoints**
- **None**: All order endpoints require authentication

---