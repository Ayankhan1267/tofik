## 📘 Auth API Payload Documentation

### 📱 **Login - Send OTP**

**POST** `/auth/login`

| Field         | Type     | Required | Description                     |
| ------------- | -------- | -------- | ------------------------------- |
| `phoneNumber` | `string` | ✅        | Mobile number with country code |

**Notes:**
- Phone number must include country code (e.g., `+919876543210`)
- Valid Indian mobile numbers only
- System will send 6-digit OTP to the provided number

---

### 🔐 **Verify OTP**

**POST** `/auth/verify-otp`

| Field         | Type     | Required | Description                           |
| ------------- | -------- | -------- | ------------------------------------- |
| `phoneNumber` | `string` | ✅        | Must match the number OTP was sent to |
| `otp`         | `number` | ✅        | 6-digit OTP received on the device    |

**Notes:**
- OTP expires after 5 minutes
- Maximum 3 attempts allowed per OTP
- Returns access token and refresh token on successful verification
- Creates new user account if phone number doesn't exist

---

### 👤 **Get Current User Profile**

**GET** `/auth/me`

| Header          | Type     | Required | Description              |
| --------------- | -------- | -------- | ------------------------ |
| `Authorization` | `string` | ✅        | `Bearer {{accessToken}}` |

📭 **No body payload required**

**Notes:**
- Returns complete user profile including addresses
- Requires valid authentication token
- Token must not be expired

---

### ✏️ **Update Profile**

**POST** `/auth/update-profile`

| Field       | Type     | Required | Description                    |
| ----------- | -------- | -------- | ------------------------------ |
| `firstName` | `string` | ✅        | User's first name (1-50 chars) |
| `lastName`  | `string` | ✅        | User's last name (1-50 chars)  |
| `email`     | `string` | ✅        | Valid email address            |

**Authentication Required:** `Bearer {{accessToken}}`

**Notes:**
- Email must be unique across all users
- First and last names are trimmed automatically
- Email format validation applied

---

### 🏠 **Add Address**

**POST** `/auth/address`

| Field       | Type      | Required | Description                        |
| ----------- | --------- | -------- | ---------------------------------- |
| `type`      | `string`  | ✅        | Address type: `home` or `work`     |
| `street`    | `string`  | ✅        | Street address (max 200 chars)     |
| `city`      | `string`  | ✅        | City name (max 50 chars)           |
| `state`     | `string`  | ✅        | State name (max 50 chars)          |
| `pincode`   | `string`  | ✅        | 6-digit postal code                |
| `country`   | `string`  | ✅        | Country name (default: "India")    |
| `isDefault` | `boolean` | ✅        | Set as default address            |

**Authentication Required:** `Bearer {{accessToken}}`

**Notes:**
- If `isDefault` is true, all other addresses become non-default
- Pincode must be exactly 6 digits
- Maximum 5 addresses per user
- First address is automatically set as default

---

### 📝 **Update Address**

**POST** `/auth/address/:addressId`

| Field       | Type      | Required | Description                       |
| ----------- | --------- | -------- | --------------------------------- |
| `type`      | `string`  | ✅        | Updated address type              |
| `street`    | `string`  | ✅        | Updated street address            |
| `city`      | `string`  | ✅        | Updated city name                 |
| `state`     | `string`  | ✅        | Updated state name                |
| `pincode`   | `string`  | ✅        | Updated 6-digit postal code       |
| `country`   | `string`  | ❌        | Updated country name              |
| `isDefault` | `boolean` | ✅        | Set as default address           |

**Authentication Required:** `Bearer {{accessToken}}`

**Notes:**
- Address ID must be valid MongoDB ObjectId
- User can only update their own addresses
- Same validation rules as add address apply

---

### 🗑️ **Delete Address**

**DELETE** `/auth/address/:addressId`

| Header          | Type     | Required | Description              |
| --------------- | -------- | -------- | ------------------------ |
| `Authorization` | `string` | ✅        | `Bearer {{accessToken}}` |

📭 **No body payload required**

**Notes:**
- Address ID must be valid MongoDB ObjectId
- User can only delete their own addresses
- Cannot delete if it's the only address
- If default address is deleted, another address becomes default

---

### 🚪 **Logout**

**POST** `/auth/logout`

| Header          | Type     | Required | Description              |
| --------------- | -------- | -------- | ------------------------ |
| `Authorization` | `string` | ✅        | `Bearer {{accessToken}}` |

📭 **No body payload required**

**Notes:**
- Invalidates the current access token
- Removes refresh token from database
- User needs to login again to get new tokens

---

### 📋 **Field Validation Rules**

#### **Phone Number**
- Must start with country code (+91 for India)
- Must be 10 digits after country code
- Format: `+919876543210`

#### **Name Fields**
- Minimum 1 character, maximum 50 characters
- Only alphabets and spaces allowed
- Automatically trimmed

#### **Email**
- Must be valid email format
- Must be unique across all users
- Automatically converted to lowercase

#### **Pincode**
- Must be exactly 6 digits
- Indian postal code format

#### **Address Type**
- Only `home` or `work` allowed
- Case sensitive

---

### ⚠️ **Common Error Responses**

#### **Invalid Phone Number**
```json
{
  "success": false,
  "message": "Invalid phone number provided"
}
```

#### **Invalid OTP**
```json
{
  "success": false,
  "message": "Invalid OTP"
}
```

#### **Unauthorized Access**
```json
{
  "success": false,
  "message": "Unauthorized access"
}
```

#### **Email Already Exists**
```json
{
  "success": false,
  "message": "User with john@example.com already exists"
}
```

#### **Address Not Found**
```json
{
  "success": false,
  "message": "Address not found"
}
```