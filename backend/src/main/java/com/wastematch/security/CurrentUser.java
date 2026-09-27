package com.wastematch.security;

/**
 * Simple holder placed in the SecurityContext principal for authenticated requests.
 */
public record CurrentUser(Long id, String email) {}
