# Intent: Fix Catalog APIs and Organization Discovery

## Problem
The dashboard is currently experiencing 500 errors when fetching catalog categories and items. Additionally, the client-side AuthContext is failing to identify the active organization (evidenced by the sidebar showing "Organização" instead of the real name), despite the server-side helpers being able to find it.

## Objectives
- Resolve the `500 Internal Server Error` in `/api/catalog/categories` and `/api/catalog/items`.
- Ensure the `AuthContext` correctly loads the organization details on the client side.
- Stabilize the multi-tenant data access layer using robust RLS (Row Level Security).

## Stakeholders
- Backend/DB Developers
- Frontend Engineers (Dashboard)
- Users with multiple stores

## Constraints
- Must maintain data isolation between organizations.
- Must support 1000+ stores (parallel processing).
- E-mail and Role remain read-only in the profile.
