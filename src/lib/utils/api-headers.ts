import { config } from '$lib/stores/settings.svelte';

/**
 * Get the LibertAI API key from settings
 * Prefers libertaiApiKey, falls back to legacy apiKey
 */
export function getApiKey(): string {
	const currentConfig = config();
	const libertaiKey = currentConfig.libertaiApiKey?.toString().trim();
	const legacyKey = currentConfig.apiKey?.toString().trim();
	return libertaiKey || legacyKey || '';
}

/**
 * Get the LibertAI API base URL from settings
 */
export function getApiBaseUrl(): string {
	const currentConfig = config();
	const baseUrl = currentConfig.libertaiBaseUrl?.toString().trim();
	return baseUrl || 'https://api.libertai.io/v1';
}

/**
 * Get authorization headers for API requests
 * Includes Bearer token if API key is configured
 */
export function getAuthHeaders(): Record<string, string> {
	const apiKey = getApiKey();
	return apiKey ? { Authorization: `Bearer ${apiKey}` } : {};
}

/**
 * Get standard JSON headers with optional authorization
 */
export function getJsonHeaders(): Record<string, string> {
	return {
		'Content-Type': 'application/json',
		...getAuthHeaders()
	};
}
