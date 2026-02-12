/**
 * PropsService - Server properties management
 *
 * For LibertAI, we don't have a /props endpoint like llama-server.
 * This service provides sensible defaults for the UI.
 *
 * **Used by:**
 * - serverStore: Primary consumer for server state management
 */
export class PropsService {
	// ─────────────────────────────────────────────────────────────────────────────
	// Fetching
	// ─────────────────────────────────────────────────────────────────────────────

	/**
	 * Returns default server properties for LibertAI
	 * LibertAI doesn't have a /props endpoint, so we return defaults
	 */
	static async fetch(_autoload = false): Promise<ApiLlamaCppServerProps> {
		// Return sensible defaults for LibertAI
		return {
			total_slots: 1,
			chat_template: '',
			default_generation_settings: {
				temperature: 0.8,
				top_k: 40,
				top_p: 0.95,
				min_p: 0.05,
				max_tokens: -1
			},
			model: {
				id: 'libertai',
				modalities: {
					text: true,
					vision: true, // LibertAI supports vision models
					audio: false
				}
			}
		} as unknown as ApiLlamaCppServerProps;
	}

	/**
	 * Returns default properties for a specific model
	 * For LibertAI, all models use the same defaults
	 */
	static async fetchForModel(_modelId: string, _autoload = false): Promise<ApiLlamaCppServerProps> {
		return PropsService.fetch();
	}
}
