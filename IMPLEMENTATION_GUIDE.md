# Shopify PII Consent App - Implementation Guide

## Overview
This Shopify embedded app implements a customer data insights dashboard with proper PII (Personally Identifiable Information) consent management. The app requires explicit merchant consent before accessing customer and order data.

## What Was Built

### Phase 1: Backend (✅ Complete)

#### 1. Database Schema
- **File**: `prisma/schema.prisma`
- **Added**: `ConsentRecord` model to track merchant consent
- **Fields**:
  - `shop`: Unique shop identifier
  - `hasConsented`: Boolean consent status
  - `consentedAt`: Timestamp of consent
  - `consentedBy`: Email of user who consented
  - `consentVersion`: Version tracking for consent changes
  - `scopesConsented`: Scopes that were granted

#### 2. Consent Utilities
- **File**: `app/consent.server.js`
- **Functions**:
  - `getConsentStatus(shop)`: Check if a shop has consented
  - `recordConsent(shop, userEmail, scopes)`: Save consent record
  - `revokeConsent(shop)`: Remove consent
  - `hasConsented(shop)`: Boolean check for consent
  - `getRequiredScopes()`: Get list of scopes with descriptions

#### 3. API Routes

##### Consent Management Route
- **File**: `app/routes/app.consent.jsx`
- **Endpoints**:
  - `GET /app/consent` - Display consent page
  - `POST /app/consent` - Accept consent
- **Features**:
  - Shows detailed scope descriptions
  - Displays privacy notice
  - Requires checkbox confirmation
  - Shows existing consent status if already granted

##### Customer Data Route
- **File**: `app/routes/app._index.jsx` (updated)
- **Endpoint**: `GET /app`
- **Features**:
  - Checks for consent before loading
  - Redirects to consent page if not consented
  - Fetches customer data via GraphQL
  - Displays customer insights dashboard

### Phase 2: Frontend (✅ Complete)

#### 1. Consent Page UI
- **File**: `app/routes/app.consent.jsx`
- **Features**:
  - Professional consent request interface
  - Detailed scope explanations
  - Privacy notice
  - Confirmation checkbox
  - Status display for existing consent
  - Uses Shopify Polaris web components

#### 2. Customer Insights Dashboard
- **File**: `app/routes/app._index.jsx`
- **Features**:
  - Statistics cards (Total Customers, Total Orders)
  - Recent customers list with PII data
  - Customer details display
  - Privacy information sidebar
  - Link to view permissions
  - Clean, Shopify-native design

#### 3. Navigation
- **File**: `app/routes/app.jsx`
- **Updated navigation**:
  - "Customer Insights" → Main dashboard
  - "Permissions" → Consent management

## How It Works

### Flow Diagram
```
1. Merchant installs app
   ↓
2. Merchant navigates to /app
   ↓
3. Consent check → No consent?
   ↓
4. Redirect to /app/consent
   ↓
5. Merchant reviews permissions
   ↓
6. Merchant accepts (checkbox + button)
   ↓
7. Consent saved to database
   ↓
8. Redirect to /app
   ↓
9. Customer data fetched and displayed
```

### Key Security Features
- ✅ Consent required before any PII access
- ✅ Explicit checkbox confirmation
- ✅ Scope descriptions and reasons
- ✅ Consent tracked per shop
- ✅ User email recorded with consent
- ✅ Version tracking for future updates

## Scopes Required

The app requests the following scopes (already configured in `shopify.app.toml`):

1. **read_customers**: Access to customer PII
   - Names, emails, phone numbers
   - Customer account information
   
2. **read_orders**: Access to order data
   - Order details and history
   - Purchase patterns

## Files Created/Modified

### Created Files
- ✅ `app/consent.server.js` - Consent utility functions
- ✅ `app/routes/app.consent.jsx` - Consent page and API
- ✅ `prisma/migrations/20251105203137_add_consent_record/migration.sql` - Database migration

### Modified Files
- ✅ `prisma/schema.prisma` - Added ConsentRecord model
- ✅ `app/routes/app._index.jsx` - Customer insights dashboard
- ✅ `app/routes/app.jsx` - Updated navigation

## Testing the App

### 1. Start Development Server
```bash
npm run dev
```

### 2. Test Flow
1. Open the app in Shopify admin
2. You should be redirected to `/app/consent`
3. Review the permission request
4. Check the consent checkbox
5. Click "Accept and Continue"
6. You should see the Customer Insights Dashboard
7. Customer data will be displayed (if available in test store)

### 3. Test Consent Persistence
1. Navigate to "Permissions" in the nav
2. You should see your existing consent status
3. Try navigating away and back - consent should persist

## GraphQL Queries Used

### Customer Data Query
```graphql
query getCustomers {
  customers(first: 10) {
    edges {
      node {
        id
        displayName
        email
        phone
        numberOfOrders
        createdAt
      }
    }
  }
}
```

## Design Choices

### UI Library
We used **Shopify Polaris Web Components** (`<s-*>` tags) because:
- ✅ Already integrated in the template
- ✅ Official Shopify components
- ✅ Automatically matches Shopify admin design
- ✅ Lightweight bundle size
- ✅ Perfect for embedded apps

### Database
- **SQLite** (dev): Simple local development
- **Prisma ORM**: Type-safe database access
- Ready to migrate to PostgreSQL for production

### Architecture
- **Server-side checks**: Consent verified on every request
- **Redirect pattern**: Automatic redirect to consent if needed
- **Session-based auth**: Using Shopify's built-in auth

## Next Steps for Production

### 1. Environment Variables
Ensure these are set:
```bash
SHOPIFY_API_KEY=your_api_key
SHOPIFY_API_SECRET=your_api_secret
SCOPES=read_customers,read_orders
```

### 2. Database Migration
For production, migrate from SQLite to PostgreSQL:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

### 3. Additional Features to Consider
- [ ] Consent revocation UI
- [ ] Export customer data
- [ ] Advanced analytics
- [ ] Webhook handlers for data deletion requests
- [ ] GDPR compliance features
- [ ] Audit logging

### 4. Testing
- [ ] Test with actual Shopify store
- [ ] Test consent flow with different user roles
- [ ] Test data fetching with real customer data
- [ ] Performance testing with large datasets

## Support & Documentation
- [Shopify App Development Docs](https://shopify.dev/docs/apps)
- [React Router 7 Docs](https://reactrouter.com/)
- [Polaris Components](https://shopify.dev/docs/api/app-home/using-polaris-components)
- [Prisma Docs](https://www.prisma.io/docs)

---

**Built with**: React Router 7, Shopify CLI, Polaris Web Components, Prisma, SQLite
**Status**: ✅ Ready for Development Testing

