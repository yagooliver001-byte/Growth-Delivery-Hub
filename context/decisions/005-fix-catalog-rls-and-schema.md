# Decision 005: Fix Catalog RLS and Schema Access

## Context
The previous attempts to fix the organization discovery relied on server-side helpers using `service_role`. While this works for background tasks and metrics, the client-side `AuthContext` uses the `anon` key, which respects RLS. The 500 errors in the catalog API indicate that the database queries are failing internally, likely due to missing join permissions or schema mismatches in the newly created tables.

## Proposed Changes
1.  **Consolidate Organization Discovery**: Update the client-side `AuthContext` to match the robust logic of `getCurrentOrganizationId`.
2.  **Schema Alignment**: Ensure `catalog_items` has all necessary columns for the frontend (including `category_id` and `merchant_id`).
3.  **RLS Optimization**: Implement a universal "Organization Access" policy pattern for all catalog-related tables to prevent 500 errors during joins.

## Technical Details
- **API Catalog**: Wrap queries in `maybeSingle()` or check for existence before joining to avoid PostgREST 500 errors when data is missing.
- **Join Permissions**: Ensure the `anon` role has permission to select from `catalog_categories` when queried through `catalog_items`.

## Alternatives Considered
- Disabling RLS (Rejected: Compromises security).
- Using `service_role` on the client (Rejected: Critical security violation).

## Impact
- **Positive**: Stable dashboard, correct organization names, and working iFood catalog synchronization.
- **Negative**: Requires careful policy testing to ensure no data leakage.
