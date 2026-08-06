/**
 * ReviewShield RBAC Configuration
 * 
 * Central source of truth for role-based page access.
 * All frontend guards and sidebar filtering reference this file.
 */

// Maps each role to the exact set of page IDs it is allowed to view.
export const ROLE_PAGES = {
  'consumer': [
    'dashboard',
    'checker',
    'analyzer',
    'history',
    'ai-detect',
    'explainable',
    'nlp',
    'gnn',
  ],
  'business-admin': [
    'business-analytics',
    'bulk-upload',
    'reports',
  ],
  'system-admin': [
    'admin-users',
    'admin-datasets',
    'admin-cloud',
  ],
};

// Default landing page for each role after login
export const ROLE_DEFAULT_PAGE = {
  'consumer':      'dashboard',
  'business-admin': 'business-analytics',
  'system-admin':  'admin-cloud',
};

/**
 * Returns true if the given role is allowed to access the given page.
 * @param {string} role - User role string (e.g. 'consumer')
 * @param {string} pageId - Page ID string (e.g. 'dashboard')
 * @returns {boolean}
 */
export function isPageAllowed(role, pageId) {
  const allowed = ROLE_PAGES[role];
  if (!allowed) return false;
  return allowed.includes(pageId);
}

/**
 * Returns the default landing page for a given role.
 * Falls back to 'dashboard' if role is unrecognised.
 * @param {string} role
 * @returns {string}
 */
export function getDefaultPage(role) {
  return ROLE_DEFAULT_PAGE[role] || 'dashboard';
}
