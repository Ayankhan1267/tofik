# 🔐 Authentication System Integration

## 📋 Overview

Complete authentication system integration with React Query (TanStack Query) and Zustand for state management. Supports OTP-based authentication, profile management, and address management.

## 🏗️ Architecture

```
Frontend Architecture:
├── 🏪 State Management (Zustand)
│   ├── userStore.js - Global user state
│   └── cartStore.js - Shopping cart state
├── 🔄 Server State (React Query)
│   ├── Authentication queries/mutations
│   ├── Profile management
│   └── Address management
├── 🌐 API Layer
│   ├── api.js - Base API client
│   ├── authService.js - Auth endpoints
│   └── tokenManager - Secure token storage
└── 🎯 UI Components
    ├── LoginModal.jsx - OTP authentication
    ├── Header.jsx - Auth status display
    ├── Account page - Profile management
    └── Addresses page - Address CRUD
```

## 🚀 Features Implemented

### ✅ **Authentication Flow**

- 📱 **OTP Login**: Phone number → OTP verification → Access token
- 🔒 **Secure Storage**: localStorage for access tokens
- 🔄 **Auto-refresh**: Profile data on login
- 🚪 **Logout**: Token cleanup and state reset

### ✅ **Profile Management**

- 👤 **Get Profile**: Fetch user data from `/auth/me`
- ✏️ **Update Profile**: Update firstName, lastName, email
- 📞 **Phone Lock**: Phone number cannot be changed (security)
- ✨ **Real-time Updates**: Instant UI updates with optimistic loading

### ✅ **Address Management**

- 🏠 **CRUD Operations**: Create, Read, Update, Delete addresses
- 🎯 **Default Address**: Set/manage default shipping address
- 🏷️ **Address Types**: Home, Work, Other
- ✅ **Validation**: Pincode, state, city validation
- 🔄 **Real-time Sync**: Instant updates across the app

## 📂 File Structure

```
client/
├── store/
│   ├── userStore.js          # 🏪 Zustand user state
│   └── cartStore.js          # 🛒 Cart state (existing)
├── services/
│   └── authService.js        # 🌐 API service functions
├── hooks/
│   ├── useAuth.js           # 🔄 React Query hooks
│   └── useAuthInit.js       # 🚀 Auth initialization
├── lib/
│   └── api.js               # 🔧 API client & token manager
├── components/
│   ├── auth/
│   │   └── LoginModal.jsx   # 📱 OTP authentication UI
│   └── common/
│       └── Header.jsx       # 🧭 Navigation with auth status
├── app/(main)/profile/
│   ├── account/page.jsx     # 👤 Profile management
│   └── addresses/page.jsx   # 🏠 Address management
└── providers/
    └── QueryProvider.jsx    # ⚙️ React Query setup
```

## 🎯 How to Use

### **1. Authentication Hooks**

```jsx
import { useLogin, useVerifyOtp, useGetProfile, useLogout } from '../hooks/useAuth'
import useUserStore from '../store/userStore'

function MyComponent() {
    // Get auth state
    const { user, isAuthenticated, isLoading } = useUserStore()

    // Auth mutations
    const loginMutation = useLogin()
    const verifyOtpMutation = useVerifyOtp()
    const logoutMutation = useLogout()

    // Profile query
    const { data: profile, refetch } = useGetProfile()

    const handleLogin = (phoneNumber) => {
        loginMutation.mutate(phoneNumber)
    }

    const handleVerifyOtp = (phoneNumber, otp) => {
        verifyOtpMutation.mutate({ phoneNumber, otp })
    }
}
```

### **2. Profile Management**

```jsx
import { useUpdateProfile } from '../hooks/useAuth'

function ProfileForm() {
    const updateProfileMutation = useUpdateProfile()

    const handleSave = (profileData) => {
        updateProfileMutation.mutate({
            firstName: 'John',
            lastName: 'Doe',
            email: 'john@example.com'
        })
    }
}
```

### **3. Address Management**

```jsx
import { useAddAddress, useUpdateAddress, useDeleteAddress } from '../hooks/useAuth'

function AddressManager() {
    const addAddressMutation = useAddAddress()
    const updateAddressMutation = useUpdateAddress()
    const deleteAddressMutation = useDeleteAddress()

    const handleAddAddress = () => {
        addAddressMutation.mutate({
            type: 'home',
            street: '123 Main St',
            city: 'Mumbai',
            state: 'Maharashtra',
            pincode: '400001',
            country: 'India',
            isDefault: true
        })
    }

    const handleUpdateAddress = (addressId, addressData) => {
        updateAddressMutation.mutate({ addressId, addressData })
    }

    const handleDeleteAddress = (addressId) => {
        deleteAddressMutation.mutate(addressId)
    }
}
```

## 🔧 API Endpoints

| Method   | Endpoint               | Purpose                  |
| -------- | ---------------------- | ------------------------ |
| `POST`   | `/auth/login`          | Send OTP to phone number |
| `POST`   | `/auth/verify-otp`     | Verify OTP and get token |
| `GET`    | `/auth/me`             | Get current user profile |
| `POST`   | `/auth/update-profile` | Update user profile      |
| `POST`   | `/auth/address`        | Add new address          |
| `POST`   | `/auth/address/:id`    | Update address           |
| `DELETE` | `/auth/address/:id`    | Delete address           |
| `POST`   | `/auth/logout`         | Logout user              |

## 🎨 UI/UX Features

### **Loading States**

- ⏳ Skeleton loading for profile data
- 🔄 Button loading states during API calls
- 📱 Form validation with real-time feedback

### **Error Handling**

- 🚨 Toast notifications for errors
- ✅ Success messages for completed actions
- 🔄 Automatic retry on network failures

### **Form Validation**

- 📧 Email format validation
- 📱 Phone number format validation
- 📮 6-digit pincode validation
- ✏️ Required field validation

## 🧪 Testing

### **Test the Authentication Flow**

1. **Start the servers:**

    ```bash
    # Terminal 1 - Backend
    cd server && npm run dev

    # Terminal 2 - Frontend
    cd client && npm run dev
    ```

2. **Visit test page:**

    ```
    http://localhost:3000/auth-test
    ```

3. **Test authentication:**
    - Enter phone number: `+917008974795`
    - Click "Send OTP" (check console for OTP)
    - Enter the OTP and verify
    - Test profile updates and address management

### **Test the Profile Pages**

1. **Login first** via the header login modal
2. **Visit profile pages:**
    - Account: `http://localhost:3000/profile/account`
    - Addresses: `http://localhost:3000/profile/addresses`

## 🔒 Security Features

### **Token Management**

- ✅ Secure localStorage storage
- ✅ Automatic token injection
- ✅ Token cleanup on logout
- ✅ Cross-tab logout sync

### **API Security**

- ✅ Authorization headers
- ✅ Request/response validation
- ✅ Error message sanitization
- ✅ CORS protection

### **Input Validation**

- ✅ Frontend validation
- ✅ Backend validation
- ✅ XSS protection
- ✅ SQL injection protection

## 🚨 Error Handling

### **Network Errors**

```jsx
// Automatic error handling with toast notifications
const { mutate } = useLogin()

mutate(phoneNumber, {
    onError: (error) => {
        // Automatically shows toast error
        console.error('Login failed:', error.message)
    }
})
```

### **Validation Errors**

```jsx
// Form validation with immediate feedback
if (!email.includes('@')) {
    toast.error('Please enter a valid email address')
    return
}
```

## 🔄 State Management

### **Zustand Store (userStore.js)**

```jsx
const useUserStore = create(
    persist((set, get) => ({
        // State
        user: null,
        isAuthenticated: false,
        isLoading: false,

        // Actions
        setUser: (userData) => set({ user: userData, isAuthenticated: true }),
        clearUser: () => set({ user: null, isAuthenticated: false }),
        handleLoginSuccess: (token, user) => {
            /* ... */
        },
        handleLogout: () => {
            /* ... */
        }
    }))
)
```

### **React Query Integration**

```jsx
// Automatic caching and background updates
export const useGetProfile = () => {
    return useQuery({
        queryKey: ['auth', 'profile'],
        queryFn: authService.getProfile,
        staleTime: 5 * 60 * 1000, // 5 minutes
        enabled: !!tokenManager.getToken()
    })
}
```

## 📈 Performance Optimizations

- 🚀 **Query Caching**: 5-minute stale time for profile data
- 🔄 **Background Updates**: Automatic refetch on window focus
- 📦 **Bundle Splitting**: Lazy loading of authentication components
- 💾 **Persistent Storage**: User data survives page refreshes
- ⚡ **Optimistic Updates**: Immediate UI feedback

## 🎯 Next Steps

1. **Email Verification**: Add email verification flow
2. **Password Reset**: Implement password reset via OTP
3. **Social Login**: Add Google/Facebook login options
4. **2FA**: Implement two-factor authentication
5. **Profile Pictures**: Add image upload functionality

## 🐛 Troubleshooting

### **Common Issues**

1. **OTP not received**: Check backend console for OTP
2. **Token expired**: Clear localStorage and login again
3. **CORS errors**: Ensure backend CORS is configured
4. **Profile not loading**: Check network tab for API errors

### **Debug Mode**

```jsx
// Enable React Query DevTools
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'

// View in browser - DevTools panel shows query states
```

---

## 🏆 Success!

Your authentication system is now fully integrated with:

- ✅ OTP-based authentication
- ✅ Profile management
- ✅ Address CRUD operations
- ✅ Secure token storage
- ✅ Real-time state synchronization
- ✅ Comprehensive error handling
- ✅ Loading states and UX polish

The system is production-ready and follows all modern React/Next.js best practices! 🎉
