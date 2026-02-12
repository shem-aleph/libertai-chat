import { PropsService } from '$lib/services/props';
import { ServerRole } from '$lib/enums';
import { getApiKey } from '$lib/utils';

/**
 * serverStore - Server connection state for LibertAI
 *
 * For LibertAI, we're connecting to a remote API rather than a local server.
 * This store manages the connection state and provides sensible defaults.
 */
class ServerStore {
	// ─────────────────────────────────────────────────────────────────────────────
	// State
	// ─────────────────────────────────────────────────────────────────────────────

	props = $state<ApiLlamaCppServerProps | null>(null);
	loading = $state(false);
	error = $state<string | null>(null);
	role = $state<ServerRole | null>(ServerRole.ROUTER); // LibertAI is always "router" mode (multiple models)
	private fetchPromise: Promise<void> | null = null;

	// ─────────────────────────────────────────────────────────────────────────────
	// Getters
	// ─────────────────────────────────────────────────────────────────────────────

	get defaultParams(): ApiLlamaCppServerProps['default_generation_settings']['params'] | null {
		return this.props?.default_generation_settings?.params || null;
	}

	get contextSize(): number | null {
		// LibertAI models typically have large context sizes
		return this.props?.default_generation_settings?.n_ctx ?? 128000;
	}

	get webuiSettings(): Record<string, string | number | boolean> | undefined {
		return this.props?.webui_settings;
	}

	get isRouterMode(): boolean {
		// LibertAI always acts like router mode (multiple models available)
		return true;
	}

	get isModelMode(): boolean {
		return false;
	}

	get isConnected(): boolean {
		// For LibertAI, we're "connected" if we have an API key
		return !!getApiKey();
	}

	// ─────────────────────────────────────────────────────────────────────────────
	// Data Handling
	// ─────────────────────────────────────────────────────────────────────────────

	async fetch(): Promise<void> {
		if (this.fetchPromise) return this.fetchPromise;

		this.loading = true;
		this.error = null;

		const fetchPromise = (async () => {
			try {
				// Check if API key is configured
				const apiKey = getApiKey();
				if (!apiKey) {
					this.error = 'No API key configured. Please add your LibertAI API key in settings.';
					this.props = null;
					return;
				}

				// Get default props (LibertAI doesn't have a /props endpoint)
				const props = await PropsService.fetch();
				this.props = props;
				this.error = null;
				this.role = ServerRole.ROUTER;
			} catch (error) {
				this.error = this.getErrorMessage(error);
				console.error('Error initializing server state:', error);
			} finally {
				this.loading = false;
				this.fetchPromise = null;
			}
		})();

		this.fetchPromise = fetchPromise;
		await fetchPromise;
	}

	private getErrorMessage(error: unknown): string {
		if (error instanceof Error) {
			const message = error.message || '';

			if (error.name === 'TypeError' && message.includes('fetch')) {
				return 'Unable to connect to LibertAI API';
			} else if (message.includes('ECONNREFUSED')) {
				return 'Connection refused - LibertAI API may be unavailable';
			} else if (message.includes('ETIMEDOUT')) {
				return 'Request timed out';
			} else if (message.includes('503')) {
				return 'LibertAI API temporarily unavailable';
			} else if (message.includes('500')) {
				return 'LibertAI API error';
			} else if (message.includes('403') || message.includes('401')) {
				return 'Invalid API key - please check your LibertAI API key';
			}
		}

		return 'Failed to connect to LibertAI API';
	}

	clear(): void {
		this.props = null;
		this.error = null;
		this.loading = false;
		this.role = ServerRole.ROUTER;
		this.fetchPromise = null;
	}

	/**
	 * Check API key validity by making a test request
	 */
	async validateApiKey(): Promise<boolean> {
		const apiKey = getApiKey();
		if (!apiKey) return false;

		try {
			// Try to fetch models as a validation check
			const { ModelsService } = await import('$lib/services/models');
			await ModelsService.list();
			return true;
		} catch {
			return false;
		}
	}
}

export const serverStore = new ServerStore();

export const serverProps = () => serverStore.props;
export const serverLoading = () => serverStore.loading;
export const serverError = () => serverStore.error;
export const serverRole = () => serverStore.role;
export const defaultParams = () => serverStore.defaultParams;
export const contextSize = () => serverStore.contextSize;
export const isRouterMode = () => serverStore.isRouterMode;
export const isModelMode = () => serverStore.isModelMode;
export const isConnected = () => serverStore.isConnected;
