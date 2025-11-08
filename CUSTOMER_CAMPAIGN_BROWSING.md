# Customer Campaign Browsing Feature 🎁

## Overview
This feature allows customers to browse active campaigns, claim coupons, and redeem them directly from the platform.

## Features Implemented

### 1. **Browse Campaigns Page** (`/browse-campaigns`)
- **Location**: `frontend/src/pages/BrowseCampaigns.js`
- **Access**: Available to all authenticated customers
- **Features**:
  - View all active campaigns in a beautiful card-based grid layout
  - Search campaigns by name or description
  - Filter campaigns by type (percentage, fixed, BOGO, free shipping)
  - See campaign details including:
    - Discount amount and type
    - Merchant name
    - Expiry date
    - Usage statistics (redemptions vs max redemptions)
    - Progress bar showing campaign utilization
  - Special indicators for campaigns ending soon (within 7 days)
  - Gradient color-coded cards based on campaign type

### 2. **Claim Coupon Functionality**
- **How it works**:
  1. Customer clicks "Claim Coupon" on any active campaign
  2. System automatically generates a unique coupon code
  3. Coupon is assigned to the customer's account
  4. Redeem modal opens automatically with the claimed coupon code pre-filled
  
- **Backend Integration**:
  - Updated `generateCoupons` in `backend/controllers/couponController_new.js`
  - Added `assign_to_user` parameter to assign coupons to specific users
  - Coupons are marked with status "assigned" when claimed by customers
  - Campaign validation ensures only active campaigns allow coupon claims

### 3. **Instant Redemption**
- **Two Ways to Redeem**:
  1. **Claim & Redeem**: Claim a coupon and immediately redeem it
  2. **Redeem Existing**: Enter an existing coupon code manually

- **Redemption Modal Features**:
  - Campaign-themed gradient header
  - Coupon code input (auto-filled if claimed)
  - Transaction amount input
  - Real-time savings preview calculation
  - Shows estimated discount based on campaign type
  - Full validation with fraud detection integration

### 4. **Navigation Updates**

#### Navbar
- **Location**: `frontend/src/components/Navbar.js`
- **Customer Menu Items**:
  - Dashboard
  - **Browse Campaigns** (NEW) 🎁
  - My Coupons
  - Redeem

#### Dashboard
- **Location**: `frontend/src/pages/Dashboard.js`
- **Customer Action Buttons**:
  - **Browse Campaigns** (Primary action - gradient button)
  - Redeem Coupon (Secondary action - outline button)

### 5. **Routing**
- **Location**: `frontend/src/App.js`
- **New Route**: `/browse-campaigns`
- **Protection**: Requires authentication
- **Component**: `BrowseCampaigns`

## User Flow

### Customer Journey:
```
1. Login → Dashboard
2. Click "Browse Campaigns" (from navbar or dashboard)
3. Browse active campaigns with search/filter
4. Click "Claim Coupon" on desired campaign
5. Coupon generated and assigned to customer
6. Redemption modal opens automatically
7. Enter transaction amount
8. See estimated savings
9. Click "Redeem Now"
10. Success! Coupon redeemed and saved to backend
```

## Backend Changes

### Updated Controllers
**File**: `backend/controllers/couponController_new.js`

#### Enhanced `generateCoupons` Function
```javascript
// New parameter: assign_to_user
const { campaign_id, count = 1, code_length = 12, prefix = '', assign_to_user } = req.body;

// Features:
- Campaign status validation (must be active)
- User assignment support
- Automatic status setting (assigned vs generated)
- Returns full coupon details including assigned user
```

#### Key Improvements:
1. **Campaign Status Check**: Only allows coupon generation from active campaigns
2. **User Assignment**: Supports `assign_to_user` parameter to assign coupons directly
3. **Status Management**: Automatically sets status to "assigned" for user-claimed coupons
4. **Access Control**: Merchants can only generate for their campaigns, customers can claim from any active campaign
5. **Full Response**: Returns complete coupon objects with all details

## API Endpoints Used

### Frontend → Backend Communication

#### 1. Get Active Campaigns
```javascript
GET /api/campaigns?status=active
Response: { campaigns: [...] }
```

#### 2. Claim Coupon (Generate & Assign)
```javascript
POST /api/coupons/generate
Body: {
  campaign_id: 123,
  count: 1,
  assign_to_user: userId  // Customer's user ID
}
Response: {
  message: "1 coupon(s) generated successfully",
  coupons: [{ id, code, status: "assigned", user_id }]
}
```

#### 3. Redeem Coupon
```javascript
POST /api/redemptions/redeem
Body: {
  coupon_code: "ABC123XYZ",
  transaction_amount: 50.00
}
Response: {
  message: "Redemption successful",
  discount_applied: 5.00,
  final_amount: 45.00
}
```

## UI/UX Features

### Campaign Card Design
- **Gradient Headers**: Color-coded by campaign type
  - Purple-Pink: Percentage discounts
  - Blue-Cyan: Fixed amount
  - Green-Emerald: BOGO offers
  - Orange-Red: Free shipping

- **Visual Indicators**:
  - ⚡ "Ending Soon" badge for campaigns within 7 days of expiry
  - Progress bars showing redemption utilization
  - Type-specific icons (Tag, Gift, Shopping Bag, Ticket)

### Responsive Design
- Mobile-friendly grid layout
- Sticky filter bar on scroll
- Touch-optimized buttons and modals
- Responsive from mobile to desktop

### Animations & Effects
- Hover effects on campaign cards
- Smooth modal transitions
- Loading spinners during async operations
- Toast notifications for success/error feedback

## Database Integration

### Coupon Record Structure
When a customer claims a coupon:
```sql
INSERT INTO coupons (
  campaign_id,
  code,
  code_encrypted,
  expiry_date,
  status,  -- 'assigned'
  user_id  -- Customer's ID
)
```

### Redemption Logging
When a coupon is redeemed:
```sql
INSERT INTO redemption_logs (
  coupon_id,
  campaign_id,
  user_id,
  transaction_amount,
  discount_applied,
  final_amount,
  redemption_status,  -- 'success'
  device_fingerprint,
  ip_address,
  ...
)
```

## Security Features

### Fraud Prevention
All redemptions pass through the fraud detection system:
- Rate limiting per user/IP
- Duplicate redemption prevention
- Device fingerprinting
- Suspicious pattern detection
- Risk scoring (0-100)
- Automatic blocking for high-risk attempts

### Access Control
- Customers can only view active campaigns
- Customers can only redeem their own assigned coupons
- Merchants cannot claim coupons from their own campaigns
- All endpoints require authentication

## Testing Guide

### Test as Customer:
1. **Login** with customer credentials
2. **Browse Campaigns**: Navigate to `/browse-campaigns`
3. **Search**: Try searching for campaign names
4. **Filter**: Filter by campaign type
5. **Claim**: Click "Claim Coupon" on an active campaign
6. **Verify**: Check that modal opens with code pre-filled
7. **Redeem**: Enter transaction amount and redeem
8. **Verify Backend**: Check that redemption is logged in database

### Database Verification:
```sql
-- Check assigned coupons
SELECT * FROM coupons WHERE user_id = <customer_id> AND status = 'assigned';

-- Check redemptions
SELECT * FROM redemption_logs WHERE user_id = <customer_id> ORDER BY redeemed_at DESC;

-- Check fraud logs
SELECT * FROM fraud_attempts WHERE user_id = <customer_id>;
```

## Benefits

### For Customers:
✅ Easy discovery of available deals
✅ One-click coupon claiming
✅ Instant redemption with savings preview
✅ Beautiful, intuitive interface
✅ Mobile-friendly experience

### For Merchants:
✅ Increased campaign visibility
✅ Direct customer engagement
✅ Real-time analytics on claims/redemptions
✅ Better conversion tracking

### For Platform:
✅ Automated coupon distribution
✅ Reduced manual coupon generation
✅ Complete audit trail
✅ Fraud detection on all redemptions
✅ Better user engagement metrics

## Future Enhancements (Ideas)

1. **Favorites**: Let customers save favorite campaigns
2. **Notifications**: Alert customers when new campaigns launch
3. **Recommendations**: AI-powered campaign suggestions
4. **Social Sharing**: Share campaigns with friends
5. **Wallet Integration**: Save claimed coupons to digital wallet
6. **Geolocation**: Show nearby merchant campaigns
7. **Categories**: Browse campaigns by category/industry
8. **Ratings**: Let customers rate redeemed campaigns

## Files Modified/Created

### Created:
- `frontend/src/pages/BrowseCampaigns.js` (NEW - 480 lines)

### Modified:
- `frontend/src/App.js` (Added route)
- `frontend/src/components/Navbar.js` (Added menu item)
- `frontend/src/pages/Dashboard.js` (Added browse button + icons)
- `backend/controllers/couponController_new.js` (Enhanced generateCoupons)

## Conclusion

This feature creates a complete customer-facing campaign browsing and redemption system, integrating seamlessly with the existing VCDS platform. Customers can now discover, claim, and redeem coupons in a beautiful, secure, and user-friendly interface.

**Status**: ✅ Ready to Use
**Last Updated**: November 7, 2025
