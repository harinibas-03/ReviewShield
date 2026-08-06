import { useEffect } from 'react';
import { isPageAllowed, getDefaultPage } from '../rbac';

/**
 * RoleGuard — Reusable access control wrapper component.
 * 
 * Renders children only if the current user's role is allowed to see pageId.
 * If not allowed, immediately redirects to the role's default landing page.
 * 
 * Usage:
 *   <RoleGuard pageId="admin-users" userRole={user?.role} onNavigate={setCurrentPage}>
 *     <AdminDashboard ... />
 *   </RoleGuard>
 * 
 * Props:
 *   pageId     {string}   - The page ID being guarded (must match rbac.js keys)
 *   userRole   {string}   - The authenticated user's role
 *   onNavigate {function} - Called with the redirect target page ID if access denied
 *   children   {node}     - Page content to render if access is granted
 */
export default function RoleGuard({ pageId, userRole, onNavigate, children }) {
  const allowed = isPageAllowed(userRole, pageId);

  useEffect(() => {
    if (!allowed && userRole) {
      // Redirect to the appropriate default page for this role
      onNavigate(getDefaultPage(userRole));
    }
  }, [allowed, userRole, onNavigate]);

  // Render nothing while redirecting to avoid flash of forbidden content
  if (!allowed) return null;

  return children;
}
