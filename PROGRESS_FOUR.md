# PROGRESS FOUR - Google OAuth Token Management Fix

## Issue Identified

Public campaign meeting bookings were failing with "Owner tokens not found" error, preventing anonymous leads from scheduling meetings with campaign owners.

## Root Cause Analysis

### Problem 1: Incorrect Token Expiry Storage

**Issue:** Code was storing fictional 30-day token expiry when Google access tokens actually expire in ~1 hour.

**Impact:**

- Token refresh logic never triggered (checked if 30 days passed)
- All API calls used expired tokens after just 1 hour
- Public bookings failed continuously

**Files Affected:**

- `actions/public.actions.ts` - refreshGoogleToken() function
- `app/api/auth/callback/route.ts` - OAuth callback

### Problem 2: Database Schema Mismatch

**Issue:** Campaign creation set `ownerId` but not `userId`, breaking the Prisma relation lookup.

**Impact:**

- `getCampaignOwnerTokens()` tried to include `user` relation via `userId`
- `userId` was NULL, so `campaign.user` returned NULL
- Error: "Campaign or user not found"

**Database State:**

```csv
Campaign: ownerId="cmi9ob89m0000611ite7j061q", userId=NULL
User: id="cmi9ob89m0000611ite7j061q", accessToken="ya29...", refreshToken="1//05..."
```

## Solutions Implemented

### 1. Fixed Token Expiry to Use Google's Actual Values

**File: `actions/public.actions.ts`**

```typescript
// BEFORE (Wrong - 30 days)
const expiresIn = Date.now() + 30 * 24 * 60 * 60 * 1000;

// AFTER (Correct - Google's actual expiry)
const expiresIn = credentials.expiry_date
  ? credentials.expiry_date
  : Date.now() + 3600 * 1000; // 1 hour default
```

**File: `app/api/auth/callback/route.ts`**

```typescript
// BEFORE (Wrong)
expiresIn: 30 * 24 * 60 * 60;

// AFTER (Correct)
expiresIn: tokens.expires_in || 3600; // Use Google's value
```

### 2. Fixed Campaign Owner Lookup to Use ownerId

**File: `actions/public.actions.ts` - getCampaignOwnerTokens()**

```typescript
// BEFORE (Broken - used NULL userId relation)
const campaign = await prisma.campaign.findUnique({
  where: { id: campaignId },
  include: { user: { select: {...} } }
});
if (!campaign?.user) return null;

// AFTER (Fixed - use ownerId directly)
const campaign = await prisma.campaign.findUnique({
  where: { id: campaignId },
  select: { ownerId: true }
});

const owner = await prisma.user.findUnique({
  where: { id: campaign.ownerId },
  select: { accessToken, refreshToken, tokenExpiry, email }
});
```

### 3. Enhanced Token Refresh Logic

**Improvements:**

- Check for missing access tokens (not just expiry)
- 5-minute buffer before expiry to prevent race conditions
- Automatic refresh using refresh_token
- Detailed logging with `[TOKEN DEBUG]`, `[TOKEN REFRESH]`, `[TOKEN ERROR]` prefixes
- Better error messages for users

**Token Lifecycle:**

1. User logs in → Store tokens with 1-hour expiry
2. Public booking happens → Check if token expired or expiring soon
3. If expired → Auto-refresh using refresh_token → Get new 1-hour token
4. Update database with fresh tokens
5. Proceed with booking

## Files Modified

1. **actions/public.actions.ts** (3 changes)

   - refreshGoogleToken() - Use Google's actual expiry_date
   - getCampaignOwnerTokens() - Fetch owner via ownerId, add auto-refresh
   - Enhanced error messages across all public actions

2. **app/api/auth/callback/route.ts** (1 change)
   - Use Google's tokens.expires_in instead of hardcoded 30 days

## Testing Results

✅ **Token Refresh Working:**

- Tokens correctly stored with 1-hour expiry
- Automatic refresh triggers when expired
- New tokens issued successfully

✅ **Public Campaign Bookings Working:**

- Anonymous leads can check availability
- Meeting booking succeeds with valid tokens
- System maintains 24/7 availability through auto-refresh

✅ **Database Queries Working:**

- Campaign lookup via ownerId successful
- User token retrieval working correctly
- No schema changes required

## Technical Details

**Token Expiry Strategy:**

- Google access_token: 1 hour (3600 seconds)
- Google refresh_token: 6 months (with inactivity expiration)
- Cookie expiry: Matches access token (1 hour)
- Refresh buffer: 5 minutes before expiry

**Auto-Refresh Triggers:**

- No access token exists
- Token expiry is NULL
- Token expires in next 5 minutes

**Logging Added:**

- `[TOKEN DEBUG]` - User token state
- `[TOKEN REFRESH]` - Refresh operation details
- `[TOKEN ERROR]` - Authentication failures

## No Database Changes Required

The fix works with existing database because:

- Campaign.ownerId already populated
- User tokens already stored
- Code now uses ownerId instead of NULL userId
- Automatic refresh updates tokens in place

## Summary

**Before:** Public bookings failed after 1 hour due to expired tokens and broken user lookup.

**After:** 24/7 public booking availability with automatic token refresh every ~55 minutes using the campaign owner's refresh_token.

**Lines of Code Changed:** ~100 lines across 2 files
**Database Migrations:** 0
**Breaking Changes:** None
**Deployment:** Ready for production
