## 📘 Admin Product API Payload Documentation

### ✅ **Top-Level Fields**

| Field                | Type            | Required | Description                                          |
| -------------------- | --------------- | -------- | ---------------------------------------------------- |
| `name`               | `string`        | ✅        | Product display name (max 200 characters)           |
| `slug`               | `string`        | ✅        | URL-safe identifier (must be unique, lowercase)     |
| `description.short`  | `string`        | ✅        | Concise description for listing pages (max 300 chars)|
| `description.long`   | `string`        | ✅        | Full detailed product description (max 2000 chars)  |
| `category`           | `string`        | ✅        | Main product category (e.g., `face-oil`)            |
| `subcategory`        | `string`        | ❌        | Subcategory under main category                      |
| `skinType`           | `array[string]` | ❌        | Suitable skin types: `oily`, `dry`, `combination`, `sensitive`, `mature` |
| `keyBenefits`        | `array[string]` | ❌        | Main product benefits (max 10 items)                |
| `skinConcerns`       | `array[string]` | ❌        | Concerns it addresses: `aging`, `dryness`, `wrinkles`, `acne` |
| `basePrice`          | `number`        | ✅        | Price before discount (must be positive)            |
| `discountPercentage` | `number`        | ❌        | Percentage discount applied (0-100)                 |
| `keyIngredients`     | `array[string]` | ❌        | Highlighted ingredients (names only, max 15 items)  |
| `status`             | `string`        | ✅        | Product status: `active`, `inactive`, `draft`       |
| `badges`             | `array[string]` | ❌        | Highlight tags: `bestseller`, `editor-choice`, `new-arrival` |

**Notes:**
- Slug must be unique across all products and contain only lowercase letters, numbers, and hyphens
- Category values are predefined in the system
- All string fields are automatically trimmed
- Badge values are predefined in the system

---

### 🖼️ **Images**

| Field       | Type            | Required | Description                           |
| ----------- | --------------- | -------- | ------------------------------------- |
| `images[]`  | `array[object]` | ❌        | Product image gallery (max 10 images)|
| `url`       | `string`        | ✅        | Full URL to the image (HTTPS only)    |
| `alt`       | `string`        | ✅        | Alt text for SEO & accessibility      |
| `isPrimary` | `boolean`       | ✅        | Indicates primary thumbnail image     |
| `order`     | `number`        | ✅        | Display order of images (1-10)        |

**Notes:**
- Only one image can be marked as primary
- Image URLs must be valid and accessible
- Order values must be unique within the product
- Supported formats: JPG, PNG, WebP

---

### 🔀 **Variants**

| Field              | Type            | Required | Description                         |
| ------------------ | --------------- | -------- | ----------------------------------- |
| `variants[]`       | `array[object]` | ✅        | Size/weight/price variants (min 1)  |
| `size`             | `string`        | ✅        | Variant size (e.g., `50g`, `100ml`) |
| `price.original`   | `number`        | ✅        | Original price (must be positive)   |
| `price.discounted` | `number`        | ✅        | Discounted price (≤ original)       |
| `price.currency`   | `string`        | ✅        | Currency code: `INR`, `USD`         |
| `stock`            | `number`        | ✅        | Quantity in stock (≥ 0)             |
| `sku`              | `string`        | ✅        | Unique SKU identifier               |
| `weight`           | `number`        | ✅        | Weight in grams (must be positive)  |
| `isDefault`        | `boolean`       | ✅        | Default variant for selection       |

**Notes:**
- At least one variant is required
- Only one variant can be marked as default
- SKU must be unique across all variants
- Discounted price cannot exceed original price

---

### 🔄 **Subscription Options**

| Field                    | Type            | Required | Description                             |
| ------------------------ | --------------- | -------- | --------------------------------------- |
| `subscription.available` | `boolean`       | ❌        | Is subscription purchase available      |
| `subscription.discount`  | `number`        | ❌        | Discount for subscriptions (1-50%)     |
| `subscription.intervals` | `array[string]` | ❌        | Options: `monthly`, `bi-monthly`, `quarterly` |

**Notes:**
- If available is true, discount and intervals are required
- Subscription discount is additional to product discount
- Maximum subscription discount is 50%

---

### 🌱 **Attributes**

| Field                  | Type      | Required | Description                            |
| ---------------------- | --------- | -------- | -------------------------------------- |
| `attributes`           | `object`  | ❌        | Various product certifications/claims  |
| `paraben_free`         | `boolean` | ❌        | Product is paraben-free                |
| `sulfate_free`         | `boolean` | ❌        | Product is sulfate-free                |
| `clinically_tested`    | `boolean` | ❌        | Tested in clinical trials              |
| `cruelty_free`         | `boolean` | ❌        | Not tested on animals                  |
| `vegan`                | `boolean` | ❌        | Contains no animal-derived ingredients |
| `organic`              | `boolean` | ❌        | Uses certified organic ingredients     |
| `dermatologist_tested` | `boolean` | ❌        | Verified by dermatologists             |

**Notes:**
- All attributes default to false if not specified
- Used for filtering and marketing purposes
- Displayed as badges on product pages

---

### 💧 **Ingredients**

| Field           | Type            | Required | Description                              |
| --------------- | --------------- | -------- | ---------------------------------------- |
| `ingredients[]` | `array[object]` | ❌        | Ingredient details (max 50 ingredients) |
| `name`          | `string`        | ✅        | Ingredient name (max 100 chars)         |
| `purpose`       | `string`        | ✅        | What it's used for (max 200 chars)      |
| `concentration` | `string`        | ✅        | Display concentration (e.g., `"2%"`)    |
| `featured`      | `boolean`       | ✅        | Whether to highlight it in marketing     |

**Notes:**
- Featured ingredients appear prominently on product pages
- Concentration can be percentage, mg, or descriptive text
- Maximum 10 ingredients can be marked as featured

---

### 🧴 **How to Use**

| Field         | Type            | Required | Description                        |
| ------------- | --------------- | -------- | ---------------------------------- |
| `howToUse[]`  | `array[object]` | ❌        | Usage instructions (max 10 steps) |
| `step`        | `number`        | ✅        | Order of instruction (1-10)       |
| `instruction` | `string`        | ✅        | Step-by-step guide (max 300 chars)|

**Notes:**
- Step numbers must be sequential starting from 1
- Instructions are displayed in step order
- Used for customer guidance and compliance

---

### ❓ **FAQs**

| Field      | Type            | Required | Description                      |
| ---------- | --------------- | -------- | -------------------------------- |
| `faqs[]`   | `array[object]` | ❌        | Common questions (max 20 FAQs)  |
| `question` | `string`        | ✅        | FAQ title (max 200 chars)       |
| `answer`   | `string`        | ✅        | FAQ content (max 1000 chars)    |
| `order`    | `number`        | ✅        | Display order (1-20)            |

**Notes:**
- FAQs are displayed in order sequence
- Used for customer support and SEO
- Order values must be unique within product

---

### 🚚 **Shipping Details**

| Field                            | Type     | Required | Description                      |
| -------------------------------- | -------- | -------- | -------------------------------- |
| `shipping.freeShippingThreshold` | `number` | ❌        | Min. order for free shipping     |
| `shipping.weight`                | `number` | ❌        | Total weight in grams            |
| `shipping.dimensions.length`     | `number` | ❌        | Package length in cm             |
| `shipping.dimensions.width`      | `number` | ❌        | Package width in cm              |
| `shipping.dimensions.height`     | `number` | ❌        | Package height in cm             |

**Notes:**
- Weight used for shipping cost calculation
- Dimensions used for packaging and delivery planning
- Free shipping threshold applies to order total

---

### 📦 **Inventory Options**

| Field                                     | Type      | Required | Description                        |
| ----------------------------------------- | --------- | -------- | ---------------------------------- |
| `inventory.trackQuantity`                 | `boolean` | ❌        | Track product stock (default: true)|
| `inventory.continueSellingWhenOutOfStock` | `boolean` | ❌        | Allow overselling (default: false) |
| `inventory.lowStockThreshold`             | `number`  | ❌        | Stock level to trigger warning     |

**Notes:**
- If tracking is disabled, stock checks are bypassed
- Overselling allows orders even when stock is 0
- Low stock threshold triggers admin notifications

---

### 📋 **Query Parameters (GET /admin/products)**

| Parameter     | Type     | Default      | Description                            |
| ------------- | -------- | ------------ | -------------------------------------- |
| `page`        | `string` | `"1"`        | Page number for pagination             |
| `limit`       | `string` | `"20"`       | Items per page (1-100)                |
| `status`      | `string` | `"all"`      | Filter by status: `active`, `inactive`, `draft`, `all` |
| `category`    | `string` | -            | Filter by product category             |
| `search`      | `string` | -            | Search in name, description, or SKU    |
| `sortBy`      | `string` | `"createdAt"`| Sort field: `name`, `basePrice`, `createdAt`, `updatedAt` |
| `sortOrder`   | `string` | `"desc"`     | Sort direction: `asc` or `desc`        |
| `minPrice`    | `string` | -            | Minimum base price filter              |
| `maxPrice`    | `string` | -            | Maximum base price filter              |

---

### 🔄 **Bulk Update Payload**

| Field       | Type            | Required | Description                           |
| ----------- | --------------- | -------- | ------------------------------------- |
| `productIds`| `array[string]` | ✅        | Array of product IDs to update        |
| `updates`   | `object`        | ✅        | Fields to update                      |

**Supported Update Fields:**
| Field               | Type            | Description                    |
| ------------------- | --------------- | ------------------------------ |
| `status`            | `string`        | Update product status          |
| `discountPercentage`| `number`        | Update discount percentage     |
| `badges`            | `array[string]` | Update product badges          |
| `category`          | `string`        | Update product category        |

**Notes:**
- Maximum 100 products per bulk update
- Product IDs must be valid MongoDB ObjectIds
- Only specified fields in updates object will be changed

---

### ⚠️ **Validation Rules**

#### **Product Name**
- Minimum 3 characters, maximum 200 characters
- Must be unique within the same category
- Special characters allowed except < > " '

#### **Slug Format**
- Must be lowercase
- Only letters, numbers, and hyphens
- Must start and end with alphanumeric character
- Must be unique across all products

#### **Price Validation**
- Must be positive numbers
- Maximum 2 decimal places
- Discounted price cannot exceed original price

#### **SKU Format**
- 3-50 characters
- Letters, numbers, hyphens, and underscores only
- Must be unique across all variants

#### **Weight and Dimensions**
- Must be positive numbers
- Weight in grams, dimensions in centimeters

---

### 🚫 **Common Error Responses**

#### **Duplicate Slug**
```json
{
  "success": false,
  "message": "Product with this slug already exists"
}
```

#### **Invalid Category**
```json
{
  "success": false,
  "message": "Invalid category. Allowed values: face-oil, serum, moisturizer"
}
```

#### **Duplicate SKU**
```json
{
  "success": false,
  "message": "Product with this SKU already exists"
}
```

#### **Invalid Price**
```json
{
  "success": false,
  "message": "Discounted price cannot exceed original price"
}
```

#### **Product Not Found**
```json
{
  "success": false,
  "message": "Product not found"
}
```