# Skin Consultation System - Complete Flow

## Overview
When a user books a consultation, the system automatically analyzes their skin using AI and generates personalized product recommendations.

---

## User Flow

### 1. User Books Consultation
**Endpoint**: `POST /v1/consultations`

```json
{
  "fullName": "Test",
  "lastName": "User",
  "age": 28,
  "address": {
    "street": "123 Test Street",
    "city": "Mumbai",
    "state": "Maharashtra",
    "pincode": "400001",
    "country": "India"
  },
  "description": "I have been dealing with oily skin and breakouts on my T-zone...",
  "scheduledDate": "2025-12-22T00:00:00.000Z",
  "scheduledTime": "15:00",
  "images": [
    {
      "url": "https://images.unsplash.com/photo-1531746020798..."
    }
  ]
}
```

**Response**:
- Consultation is created immediately with status `pending`
- Consultation number is generated (e.g., `CONS1766064792121514`)
- AI processing starts in background (doesn't block response)

---

### 2. AI Processing (Background)

The system automatically:

1. **Analyzes skin from description + images** using OpenAI GPT-4o
   - Determines skin type (oily, dry, combination, acne-prone, etc.)
   - Identifies skin concerns (acne, pores, aging, etc.)
   - Extracts lifestyle factors (water intake, stress level, diet)

2. **Creates/Updates Skin Profile**
   - Stores AI-extracted data
   - Links to consultation

3. **Generates Product Recommendations**
   - Fetches active products from catalog
   - Matches products to skin profile using AI
   - Provides detailed reasoning for each recommendation

**Processing Time**: ~20-30 seconds

---

### 3. User Views Consultation Details

**Endpoint**: `GET /v1/consultations/:id`

**Response includes**:
```json
{
  "consultation": {
    "consultationNumber": "CONS1766064792121514",
    "status": "pending",
    "scheduledDate": "2025-12-22T00:00:00.000Z",
    "scheduledTime": "15:00",
    "description": "...",
    "images": [...]
  },
  "skinProfile": {
    "aiExtractedData": {
      "skinType": "acne-prone",
      "skinConcerns": ["acne", "pores"],
      "skinGoals": "Achieve clear, balanced skin, reduce oiliness and breakouts",
      "waterIntake": "Water intake not specified",
      "stressLevel": "moderate",
      "junkIntake": "moderate",
      "sugarIntake": "moderate"
    },
    "aiRecommendations": [
      {
        "product": {...},
        "reason": "Your acne-prone skin requires..."
      }
    ]
  }
}
```

---

## Specialist Flow

### 1. Specialist Views Pending Consultations

**Endpoint**: `GET /specialist/consultations/pending`

Lists all pending consultations available for acceptance.

---

### 2. Specialist Views Consultation Details

**Endpoint**: `GET /specialist/consultations/:id`

**Response includes**:
- Full consultation details
- User information
- **Skin profile with AI analysis**
- **AI product recommendations**

This is where the specialist sees the skin profile ID.

```json
{
  "consultation": {
    "_id": "69440298ae091cfcd9744da0",
    "consultationNumber": "CONS1766064792121514",
    "user": {...},
    "description": "...",
    "images": [...],
    "status": "pending"
  },
  "skinProfile": {
    "_id": "6944029eae091cfcd9744da5",  // ← Use this ID for next steps
    "aiExtractedData": {...},
    "aiRecommendations": [...]
  }
}
```

---

### 3. Specialist Accepts Consultation

**Endpoint**: `POST /specialist/consultations/accept`

```json
{
  "consultationId": "69440298ae091cfcd9744da0"
}
```

**This creates**:
- Updates consultation status to `accepted`
- Assigns specialist to consultation
- Creates video session with session token

---

### 4. Specialist Reviews/Updates Skin Profile

Using the `skinProfileId` from step 2:

#### View Full Skin Profile
**Endpoint**: `GET /specialist/skin-profiles/:skinProfileId`

#### Update AI-Extracted Data (if needed)
**Endpoint**: `PATCH /specialist/skin-profiles/:skinProfileId/skin-data`

```json
{
  "skinType": "combination",
  "skinConcerns": ["acne", "pores", "pigmentation"],
  "currentSkincare": "Updated based on consultation",
  "allergies": "None",
  "skinGoals": "Clear skin",
  "diet": "Balanced",
  "waterIntake": "2 liters daily",
  "stressLevel": "high",
  "junkIntake": "low",
  "sugarIntake": "moderate"
}
```

#### Create Personalized Routine
**Endpoint**: `PATCH /specialist/skin-profiles/:skinProfileId/routine`

```json
{
  "morning": [
    {
      "step": 1,
      "productType": "Cleanser",
      "description": "Use gentle foaming cleanser",
      "recommendedProduct": "product_id_here"
    },
    {
      "step": 2,
      "productType": "Toner",
      "description": "Apply alcohol-free toner"
    },
    {
      "step": 3,
      "productType": "Moisturizer",
      "description": "Lightweight oil-free moisturizer"
    },
    {
      "step": 4,
      "productType": "Sunscreen",
      "description": "SPF 50 sunscreen"
    }
  ],
  "evening": [...],
  "night": [...]
}
```

---

## Technical Implementation

### AI Integration Fix Applied

**Issue**: Images were being passed as objects instead of URLs
```javascript
// BEFORE (incorrect)
imageUrls: consultation.images || []

// AFTER (correct)
imageUrls: consultation.images?.map(img => img.url) || []
```

**Location**: `server/src/controller/Consultation/consultation.controller.js:63`

---

### AI Processing Flow

1. **Consultation Created** → Returns immediately to user
2. **Background Process Starts**:
   ```javascript
   const runAIAnalysis = async () => {
     // Step 1: Analyze skin
     const aiAnalysis = await analyzeSkinFromImages({...})

     // Step 2: Create/update skin profile
     let skinProfile = await skinProfileModel.findOne({...})

     // Step 3: Generate product recommendations
     const recommendations = await getProductRecommendations(...)

     // Step 4: Save recommendations
     skinProfile.aiRecommendations = recommendations
     await skinProfile.save()
   }
   ```

---

### Endpoints Summary

#### User Endpoints
- `POST /v1/consultations` - Book consultation (AI runs automatically)
- `GET /v1/consultations` - List user's consultations
- `GET /v1/consultations/:id` - View consultation details + skin profile
- `PATCH /v1/consultations/:id/cancel` - Cancel consultation
- `GET /v1/skin-profile` - View own skin profile

#### Specialist Endpoints
- `GET /specialist/consultations/pending` - View pending consultations
- `GET /specialist/consultations/my` - View accepted consultations
- **`GET /specialist/consultations/:id`** - View consultation + skin profile (get skinProfileId here)
- `POST /specialist/consultations/accept` - Accept consultation
- `POST /specialist/consultations/reject` - Reject consultation
- `GET /specialist/skin-profiles/:id` - View skin profile
- `PATCH /specialist/skin-profiles/:id/skin-data` - Update skin data
- `PATCH /specialist/skin-profiles/:id/routine` - Create personalized routine

---

## Test Results

### Successful Test Run

**Consultation**: CONS1766064792121514

**AI Analysis**:
- Skin Type: acne-prone
- Concerns: acne, pores
- Goals: Achieve clear, balanced skin, reduce oiliness and breakouts
- Water Intake: Not specified
- Stress Level: moderate

**AI Recommendations**: 3 products
1. Test 2 - Cleanser for acne-prone skin
2. Moong Magic Cleanser - Gentle cleansing for sensitive skin
3. Pure Radiance Oil - Sun protection for acne-prone skin

**Processing Time**: ~25 seconds
**Cost**: ~$0.03 per consultation (5,000-6,000 tokens)

---

## Configuration Required

### Environment Variables
```env
OPENAI_API_KEY=sk-proj-...your-key...
```

### Server Restart
After adding OpenAI API key, restart the server to load the configuration.

---

## Error Handling

### AI Processing Failures
If AI processing fails, the system:
- Logs the error with `[AI]` prefix
- Creates skin profile with fallback data:
  ```javascript
  {
    skinType: 'normal',
    skinConcerns: [],
    stressLevel: 'moderate',
    junkIntake: 'moderate',
    sugarIntake: 'moderate'
  }
  ```
- Specialist can manually update the data later

---

## Notes

1. **AI runs asynchronously** - User gets immediate response, AI processes in background
2. **One active consultation per user** - Must cancel or complete before booking new
3. **Skin profile auto-created** - No manual creation needed
4. **Specialist gets skinProfileId** from consultation details endpoint
5. **Product recommendations** are AI-generated but specialist can override
6. **Routine creation** is entirely done by specialist (not AI)

---

## Next Steps (Deferred)

- Video call integration (currently on hold as per user request)
