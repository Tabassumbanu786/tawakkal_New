# Velocity ShipFast Integration Guide

This guide explains how the Velocity ShipFast API integration works in your e-commerce platform.

## Overview

The integration uses a 3-step authentication and order creation flow:

1. **Authentication**: Generate a token using Client ID and API Key
2. **Order Creation**: Use the token to create a forward order
3. **Tracking**: Use the token to track shipments

## Architecture

### Edge Functions

#### 1. `velocity-get-auth-token`
- **Purpose**: Manages authentication token lifecycle
- **Features**:
  - Generates new tokens using Client ID and API Key
  - Caches tokens in database with expiry time
  - Automatically returns cached token if still valid
  - Auto-refreshes expired tokens
- **Endpoint**: `https://shazam.velocity.in/custom/api/v1/auth-token`
- **Caching**: Tokens are cached in `velocity_auth_tokens` table

#### 2. `velocity-create-shipment`
- **Purpose**: Creates forward orders with Velocity ShipFast
- **Flow**:
  1. Calls `velocity-get-auth-token` to get valid token
  2. Fetches order details from database
  3. Constructs forward order payload
  4. Calls ShipFast forward-order-orchestration API
  5. Stores AWB number and tracking info
  6. Updates order status to 'processing'
- **Endpoint**: `https://shazam.velocity.in/custom/api/v1/forward-order-orchestration`

#### 3. `velocity-track-shipment`
- **Purpose**: Fetches real-time tracking information
- **Flow**:
  1. Calls `velocity-get-auth-token` to get valid token
  2. Calls ShipFast order-tracking API
  3. Merges new tracking events with existing events
  4. Updates order status if delivered
- **Endpoint**: `https://shazam.velocity.in/custom/api/v1/order-tracking`

### Database Tables

#### `velocity_auth_tokens`
```sql
- id: UUID (Primary Key)
- access_token: TEXT (Encrypted token)
- expires_at: TIMESTAMP (Token expiry)
- token_type: TEXT (Usually 'Bearer')
- created_at: TIMESTAMP
- last_refreshed_at: TIMESTAMP
```

#### `shipment_tracking`
```sql
- id: UUID
- order_id: UUID (Foreign key to orders)
- provider: TEXT ('velocity')
- awb_number: TEXT (Air Waybill number)
- tracking_url: TEXT
- current_status: TEXT
- tracking_events: JSONB (Array of events)
- shipment_data: JSONB (Full API response)
```

## Configuration

### 1. Add Secrets (Backend)
Required secrets are already configured:
- `VELOCITY_CLIENT_ID` - Your ShipFast Client ID
- `VELOCITY_API_KEY` - Your ShipFast API Key

### 2. Configure Shipping Provider (Admin Panel)
Navigate to Admin > Shipping Configuration:

1. **Base URL**: `https://shazam.velocity.in/custom` (fixed)
2. **Environment**: Production or Test
3. **Pickup Address**: Your warehouse/store details
   - Name
   - Address
   - City, State, Pincode
   - Phone number
4. **Enable/Disable**: Toggle to activate the integration

## How to Use

### For Admins: Creating Shipments

1. Go to Admin > Orders
2. Find the order you want to ship
3. Click "Create Shipment"
4. System automatically:
   - Gets authentication token
   - Creates forward order
   - Returns AWB number
   - Stores tracking information

### For Customers: Tracking Orders

1. Navigate to "Track Order" page
2. Enter either:
   - AWB Number (e.g., VEL123456789)
   - Order Number (e.g., ORD-20250131-00001)
3. View shipment timeline with all events
4. Click "Refresh" to fetch latest tracking info

## API Payload Examples

### Auth Token Request
```json
{
  "client_id": "YOUR_CLIENT_ID",
  "api_key": "YOUR_API_KEY"
}
```

### Forward Order Request
```json
{
  "merchant_order_id": "ORD-20250131-00001",
  "payment_mode": "COD",
  "cod_amount": 2500.00,
  "order_value": 2500.00,
  "customer_details": {
    "name": "Customer Name",
    "phone": "9876543210",
    "address": "Full Address",
    "city": "Mumbai",
    "state": "Maharashtra",
    "pincode": "400001"
  },
  "pickup_details": {
    "name": "Store Name",
    "phone": "9876543210",
    "address": "Pickup Address",
    "city": "Delhi",
    "state": "Delhi",
    "pincode": "110001"
  },
  "package_details": {
    "weight": 0.5,
    "length": 20,
    "breadth": 15,
    "height": 10
  },
  "products": [
    {
      "name": "Product Name",
      "quantity": 1,
      "price": 2500.00
    }
  ]
}
```

### Tracking Response
```json
{
  "awb_number": "VEL123456789",
  "current_status": "in_transit",
  "tracking_events": [
    {
      "status": "picked_up",
      "timestamp": "2025-01-03T10:30:00Z",
      "location": "Delhi Hub",
      "message": "Shipment picked up from seller"
    }
  ],
  "estimated_delivery": "2025-01-08T18:00:00Z"
}
```

## Testing

### Test Connection
1. Go to Admin > Shipping Configuration
2. Click "Test Connection"
3. System tests serviceability check for pincode 400001

### Test Shipment Creation
1. Create a test order
2. Go to Admin > Orders
3. Click "Create Shipment" on the test order
4. Check edge function logs for any errors
5. Verify AWB number is generated

### Test Tracking
1. Use the AWB number from test shipment
2. Go to "Track Order" page
3. Enter AWB number
4. Verify tracking events are displayed

## Troubleshooting

### Token Issues
- **Problem**: "Failed to get auth token"
- **Solution**: Check VELOCITY_CLIENT_ID and VELOCITY_API_KEY are set correctly

### Shipment Creation Fails
- **Problem**: "Failed to create shipment"
- **Solution**: 
  - Verify pickup address is configured
  - Check order has valid shipping address
  - Review edge function logs for API error details

### Tracking Not Working
- **Problem**: "Shipment not found"
- **Solution**:
  - Verify AWB number is correct
  - Check shipment was successfully created
  - Ensure tracking data is stored in database

## Edge Function Logs

To view logs:
1. Check browser console for any client-side errors
2. Backend logs show:
   - Token generation/caching
   - API request/response details
   - Error messages with full context

## Security

- **Tokens**: Stored securely in database with expiry
- **Credentials**: Never exposed to frontend (backend secrets only)
- **RLS Policies**: 
  - Service role can manage tokens
  - Admins can view token metadata
  - Users can only view their own shipment tracking

## Production Checklist

- [ ] Velocity ShipFast credentials added (CLIENT_ID, API_KEY)
- [ ] Pickup address configured in Admin panel
- [ ] Test shipment created successfully
- [ ] Tracking tested with real AWB number
- [ ] Integration enabled in Admin panel
- [ ] Customer-facing track order page tested

## Support

For API-related issues, contact Velocity support with:
- Your Merchant ID
- AWB number (if applicable)
- Error messages from edge function logs
- Timestamp of the issue
