# 🎯 Quick Start Guide - Coupon Generation & Redemption

## For Merchants: Generate Coupons

### Option 1: After Creating Campaign (Automatic)
```
1. Login as Merchant
2. Click "Create Campaign" button
3. Fill in campaign details:
   - Name: "Summer Sale 2025"
   - Type: "Percentage"
   - Discount: 20
   - Start/End dates
   - Max redemptions: 1000
4. Click "Create"
5. 🎉 Modal appears automatically!
   
   ┌─────────────────────────────────┐
   │  ✨ Generate Coupons            │
   │  Summer Sale 2025               │
   ├─────────────────────────────────┤
   │  📋 Campaign Details            │
   │  Type: Percentage               │
   │  Discount: 20%                  │
   │  Already Generated: 0 coupons   │
   │                                 │
   │  Number of Coupons: [100    ]  │
   │                                 │
   │  🔒 Security Features:          │
   │  ✓ AES-256 encryption          │
   │  ✓ Random generation           │
   │  ✓ Duplicate prevention        │
   │  ✓ Automatic expiration        │
   │  ✓ Unique guarantee            │
   │                                 │
   │  [Cancel] [Generate 100]       │
   └─────────────────────────────────┘

6. Enter desired count (e.g., 100)
7. Click "Generate 100 Coupons"
8. Wait ~200ms for generation
9. Success! See sample codes:
   
   ┌─────────────────────────────────┐
   │  ✅ Successfully Generated      │
   │  100 Coupons                    │
   ├─────────────────────────────────┤
   │  Sample Codes (First 10):       │
   │                                 │
   │  SUMABC123XYZ  ✓               │
   │  SUMDEF456UVW  ✓               │
   │  SUMGHI789RST  ✓               │
   │  SUMJKL012OPQ  ✓               │
   │  ...                            │
   │                                 │
   │  + 90 more codes generated      │
   │                                 │
   │  [Generate More] [Done]        │
   └─────────────────────────────────┘
```

### Option 2: Generate Anytime
```
1. Go to Campaigns page
2. Find your campaign in the table
3. Click the 🎫 (ticket icon) button
4. Same modal appears
5. Generate coupons!
```

---

## For Customers: Browse & Redeem

### Flow 1: Browse → Claim → Redeem
```
1. Login as Customer
2. Click "Browse Campaigns" (navbar or dashboard)
3. See beautiful campaign cards:

   ┌───────────────────────────────┐
   │ 🎁 20% OFF                   │ ← Gradient header
   │ Summer Sale 2025             │
   ├───────────────────────────────┤
   │ Special offer for summer!    │
   │                              │
   │ By: MerchantName             │
   │ 📅 Valid until: Dec 31, 2025│
   │ 🎫 0 / 1000 used            │
   │ ▓▓░░░░░░░░ 0%               │
   │                              │
   │ [🎁 Claim Coupon] [✓]       │
   └───────────────────────────────┘

4. Click "Claim Coupon"
5. System generates unique code for you
6. Toast notification:
   "🎉 Coupon claimed! Code: ABC123XYZ789"
   
7. Modal opens automatically:

   ┌───────────────────────────────┐
   │  🎫 Redeem Coupon            │
   │  Summer Sale 2025            │
   ├───────────────────────────────┤
   │  You're redeeming:           │
   │  20% OFF                     │
   │  ABC123XYZ789               │ ← Your code
   ├───────────────────────────────┤
   │  Coupon Code:                │
   │  [ABC123XYZ789          ]   │ ← Pre-filled!
   │                              │
   │  Transaction Amount ($):     │
   │  [50.00                 ]   │
   │                              │
   │  Estimated Savings:          │
   │  $10.00                     │ ← Live preview
   │                              │
   │  [Cancel] [Redeem Now]      │
   └───────────────────────────────┘

8. Enter purchase amount
9. See savings calculation
10. Click "Redeem Now"
11. Success! Discount applied
```

### Flow 2: Already Have Code
```
1. Click "Browse Campaigns"
2. Find relevant campaign
3. Click ✓ (checkmark icon) - quick redeem
4. Modal opens WITHOUT code pre-filled
5. Enter your existing code manually
6. Enter transaction amount
7. Redeem!
```

---

## View Your Coupons

### My Coupons Page
```
Navigate: Dashboard → My Coupons

Display:
┌─────────────────────────────────┐
│ 20% OFF                         │ ← Green gradient (active)
│ 🎫                              │
├─────────────────────────────────┤
│ Summer Sale 2025                │
│                                 │
│ ┌─────────────────────────┐    │
│ │ Coupon Code             │    │
│ │ ABC123XYZ789           │    │ ← Your unique code!
│ └─────────────────────────┘    │
│                                 │
│ 📅 Valid until Dec 31, 2025   │
│ ● Available                     │
│                                 │
│ [✨ Redeem Now]                │
└─────────────────────────────────┘

Already Redeemed:
┌─────────────────────────────────┐
│ 15% OFF                         │ ← Gray (used)
│ 🎫                              │
├─────────────────────────────────┤
│ Spring Promo                    │
│                                 │
│ ┌─────────────────────────┐    │
│ │ Coupon Code             │    │
│ │ XYZ789ABC123           │    │
│ └─────────────────────────┘    │
│                                 │
│ 📅 Redeemed on Nov 5, 2025    │
│ ● Redeemed                      │
│                                 │
│ [Already Redeemed]             │
└─────────────────────────────────┘
```

---

## Code Examples

### What Codes Look Like:
```
Format: [PREFIX][RANDOM12]
Length: 12-15 characters (with prefix)
Charset: A-Z and 0-9 only

Examples:
- ABC123XYZ789
- SUMM3R2025AB
- SAVE50K2M9N7
- DISCOUNT2024
- FREESHIP789X
```

### Encryption in Database:
```sql
-- Plain code (for lookups)
code: "ABC123XYZ789"

-- Encrypted (for security)
code_encrypted: "a3f5b8c2e1d4f6a9:8f3e2a1c5b9d7f4e6a2c8b1d9f5e3a7c..."
                 ^^^^^^^^^^^^^^^^ ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
                 Random IV        AES-256 encrypted data
```

---

## Admin Features

### Expire Old Coupons:
```bash
# As admin, run this endpoint periodically
POST /api/coupons/expire
Authorization: Bearer <admin-token>

Response:
{
  "message": "Expired coupons updated",
  "count": 42  ← Number of coupons expired
}

# Set up cron job (recommended):
# Every hour at minute 0
0 * * * * curl -X POST https://your-api.com/api/coupons/expire \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

---

## Troubleshooting

### "Access Denied" Error
**Problem**: Customer sees "Only merchants can generate coupons"
**Solution**: ✅ FIXED! Backend route updated to allow customers

### "Duplicate Code" Error
**Problem**: System says code already exists
**Solution**: ✅ PREVENTED! Multi-layer duplicate detection active

### Codes Not Showing
**Problem**: Generated codes not visible
**Solution**: Check:
1. Database: `SELECT * FROM coupons WHERE campaign_id = X`
2. Response includes `coupons` array
3. Frontend displays `coupon.code` field

### Coupon Won't Redeem
**Problem**: Redemption fails
**Checks**:
1. Coupon status = 'assigned' or 'available'
2. Expiry date > NOW()
3. Not already used (is_used = FALSE)
4. Campaign is active

---

## API Quick Reference

### Generate Coupons (Merchant/Customer):
```http
POST /api/coupons/generate
Authorization: Bearer <token>
{
  "campaign_id": 123,
  "count": 100,
  "code_length": 12,
  "prefix": "SAVE",
  "assign_to_user": 456  // Optional: for customer claims
}
```

### Get My Coupons (Customer):
```http
GET /api/coupons?assigned_to=<user_id>
Authorization: Bearer <token>
```

### Redeem Coupon:
```http
POST /api/redemptions/redeem
Authorization: Bearer <token>
{
  "coupon_code": "ABC123XYZ789",
  "transaction_amount": 50.00
}
```

---

## Security Checklist

### ✅ All Epic 2 Stories Implemented:

1. **Unique Codes**: 
   - ✓ Alphanumeric (A-Z, 0-9)
   - ✓ 12 characters default
   - ✓ Database unique constraint
   
2. **Randomness**:
   - ✓ crypto.randomBytes() used
   - ✓ No predictable patterns
   - ✓ Uniform distribution
   
3. **Encryption**:
   - ✓ AES-256-CBC algorithm
   - ✓ Random IV per encryption
   - ✓ 32-byte encryption key
   
4. **Expiration**:
   - ✓ Auto-expire endpoint exists
   - ✓ Timestamp-based checking
   - ✓ Cron job compatible
   
5. **No Duplicates**:
   - ✓ Database check before generation
   - ✓ Set-based deduplication
   - ✓ Transaction safety
   - ✓ Unique constraint

---

## Success Indicators

### You know it's working when:
✅ Merchants see coupon generation modal after creating campaigns
✅ Generated codes are 12 characters, alphanumeric
✅ Database shows encrypted codes in `code_encrypted` column
✅ No duplicate codes exist (verified with SQL query)
✅ Customers can browse campaigns without access errors
✅ Claimed coupons show unique codes in toast notifications
✅ My Coupons page displays all codes clearly
✅ Redemption works with proper discount calculation
✅ Old coupons auto-expire when endpoint is run

---

## 🎉 You're All Set!

**Everything is ready to use:**
- ✅ Merchant campaign creation & coupon generation
- ✅ All 5 Epic 2 security stories
- ✅ Customer browsing & claiming
- ✅ Unique code display everywhere
- ✅ Full redemption workflow

**Start using the system now!**

---

**Last Updated**: November 7, 2025
