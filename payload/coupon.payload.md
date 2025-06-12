## 📘 Admin Coupon API Payload Documentation

### ✅ **Top-Level Fields**

| Field            | Type     | Required | Description                                           |
| ---------------- | -------- | -------- | ----------------------------------------------------- |
| `name`           | `string` | ✅        | Coupon display name (max 100 characters)             |
| `code`           | `string` | ✅        | Unique coupon code (3-20 chars, uppercase only)      |
| `discount`       | `number` | ✅        | Discount value (percentage or fixed amount)          |
| `discountType`   | `string` | ✅        | Type: `percentage` or `fixed`                         |
| `minimumAmount`  | `number` | ❌        | Minimum order amount to apply coupon (default: 0)    |
| `maximumDiscount`| `number` | ❌        | Max discount cap for percentage coupons              |
| `startDate`      | `string` | ✅        | ISO datetime when coupon becomes active              |
| `expiryDate`     | `string` | ✅        | ISO datetime when coupon expires                     |
| `usageLimit`     | `number` | ❌        | Total usage limit across all users                   |
| `description`    | `string` | ❌        | Coupon description (max 500 characters)              |
| `isActive`       | `boolean`| ❌        | Coupon status (default: true)                        |

---

### 🎯 **Product Restrictions**

| Field               | Type            | Required | Description                                |
| ------------------- | --------------- | -------- | ------------------------------------------ |
| `applicableProducts`| `array[string]` | ❌        | Product IDs where coupon can be applied    |
| `excludedProducts`  | `array[string]` | ❌        | Product IDs where coupon cannot be applied |

**Notes:**
- Product IDs must be valid 24-character MongoDB ObjectIds
- Maximum 1000 products per array
- If `applicableProducts` is set, coupon only works on those products
- If `excludedProducts` is set, coupon works on all products except those

---

### 👥 **User Restrictions**

| Field                          | Type            | Required | Description                              |
| ------------------------------ | --------------- | -------- | ---------------------------------------- |
| `userRestrictions.newUsersOnly`| `boolean`       | ❌        | Restrict to first-time customers only    |
| `userRestrictions.specificUsers`| `array[string]`| ❌        | User IDs who can use this coupon        |

**Notes:**
- User IDs must be valid 24-character MongoDB ObjectIds
- Maximum 1000 users per array
- If `newUsersOnly` is true, only users with no previous orders can use it
- If `specificUsers` is set, only those users can use the coupon

---

### 📋 **Query Parameters (GET /admin/coupons)**

| Parameter     | Type     | Default      | Description                                    |
| ------------- | -------- | ------------ | ---------------------------------------------- |
| `page`        | `string` | `"1"`        | Page number for pagination                     |
| `limit`       | `string` | `"20"`       | Items per page (1-100)                        |
| `isActive`    | `string` | -            | Filter by active status (`"true"` or `"false"`) |
| `discountType`| `string` | -            | Filter by type: `percentage` or `fixed`       |
| `search`      | `string` | -            | Search in name, code, or description          |
| `sortBy`      | `string` | `"createdAt"`| Sort field: `name`, `code`, `discount`, `expiryDate`, `createdAt`, `usedCount` |
| `sortOrder`   | `string` | `"desc"`     | Sort direction: `asc` or `desc`               |
| `status`      | `string` | `"all"`      | Filter by status: `active`, `expired`, `inactive`, `all` |

---

### 🔄 **Bulk Update Payload**

| Field       | Type            | Required | Description                           |
| ----------- | --------------- | -------- | ------------------------------------- |
| `couponIds` | `array[string]` | ✅        | Array of coupon IDs to update         |
| `updates`   | `object`        | ✅        | Fields to update                      |

**Supported Update Fields:**
| Field        | Type     | Description                    |
| ------------ | -------- | ------------------------------ |
| `isActive`   | `boolean`| Activate/deactivate coupons    |
| `expiryDate` | `string` | Update expiry date (ISO format)|

**Notes:**
- Maximum 100 coupons per bulk update
- Coupon IDs must be valid 24-character MongoDB ObjectIds

---

### 🎫 **Apply Coupon Payload (Public Endpoint)**

| Field        | Type            | Required | Description                           |
| ------------ | --------------- | -------- | ------------------------------------- |
| `code`       | `string`        | ✅        | Coupon code to apply                  |
| `orderAmount`| `number`        | ✅        | Total order amount                    |
| `userId`     | `string`        | ❌        | User ID applying the coupon           |
| `productIds` | `array[string]` | ❌        | Product IDs in the order              |

---

### ✅ **Validate Coupon Payload (Public Endpoint)**

| Field | Type     | Required | Description           |
| ----- | -------- | -------- | --------------------- |
| `code`| `string` | ✅        | Coupon code to validate |

---

### 📊 **Response Examples**

#### **Create Coupon Response**
```json
{
  "success": true,
  "message": "The resource has been created successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Summer Sale",
    "code": "SUMMER20",
    "discount": 20,
    "discountType": "percentage",
    "minimumAmount": 500,
    "maximumDiscount": 200,
    "startDate": "2025-06-01T00:00:00.000Z",
    "expiryDate": "2025-08-31T23:59:59.000Z",
    "usageLimit": 1000,
    "usedCount": 0,
    "isActive": true,
    "isExpired": false,
    "isValid": true,
    "remainingUses": 1000
  }
}
```

#### **Apply Coupon Response**
```json
{
  "success": true,
  "message": "The operation has been successful",
  "data": {
    "coupon": {
      "id": "507f1f77bcf86cd799439011",
      "code": "SUMMER20",
      "name": "Summer Sale",
      "discountType": "percentage",
      "discount": 20
    },
    "orderAmount": 1000,
    "discountAmount": 200,
    "finalAmount": 800,
    "savings": 200
  }
}
```

#### **Analytics Response**
```json
{
  "success": true,
  "message": "Analytics data generated successfully",
  "data": {
    "totalCoupons": 150,
    "activeCoupons": 120,
    "expiredCoupons": 25,
    "inactiveCoupons": 5,
    "usedCoupons": 80,
    "unusedCoupons": 70,
    "recentCoupons": 15,
    "usageRate": "53.33",
    "topCoupons": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "name": "Summer Sale",
        "code": "SUMMER20",
        "usedCount": 245,
        "discountType": "percentage",
        "discount": 20
      }
    ]
  }
}
```

---

### ⚠️ **Validation Rules**

#### **Code Format**
- Must be 3-20 characters
- Only uppercase letters, numbers, underscores, and hyphens
- Must be unique across all coupons

#### **Discount Validation**
- Must be positive number
- Cannot exceed 100,000
- For percentage: cannot exceed 100%
- For percentage with `maximumDiscount`: maximum must be positive

#### **Date Validation**
- `expiryDate` must be after `startDate`
- Dates must be in valid ISO format

#### **Usage Limits**
- Must be positive integer
- Cannot exceed 1,000,000

#### **Array Limits**
- Maximum 1000 items for `applicableProducts`, `excludedProducts`, `specificUsers`
- Maximum 100 items for bulk update `couponIds`

---

### 🚫 **Common Error Responses**

#### **Duplicate Code**
```json
{
  "success": false,
  "message": "Coupon already exists"
}
```

#### **Invalid Date Range**
```json
{
  "success": false,
  "message": "Expiry date must be after start date"
}
```

#### **Coupon Not Found**
```json
{
  "success": false,
  "message": "Coupon not found"
}
```

#### **Minimum Amount Not Met**
```json
{
  "success": false,
  "message": "Minimum order amount is 500"
}
```