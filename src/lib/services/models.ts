import { ServerModelStatus } from '$lib/enums';
import { getJsonHeaders, getApiBaseUrl } from '$lib/utils';

/**
 * ModelsService - Stateless service for model management API communication
 *
 * This service handles communication with the LibertAI models endpoint.
 *
 * **Responsibilities:**
 * - List available models
 * - Get model information
 *
 * **Used by:**
 * - modelsStore: Primary consumer for model state management
 */
export class ModelsService {
	// ─────────────────────────────────────────────────────────────────────────────
	// Listing
	// ─────────────────────────────────────────────────────────────────────────────

	/**
	 * Fetch list of models from OpenAI-compatible endpoint
	 */
	static async list(): Promise<ApiModelListResponse> {
		const baseUrl = getApiBaseUrl();
		const response = await fetch(`${baseUrl}/models`, {
			headers: getJsonHeaders()
		});

		if (!response.ok) {
			throw new Error(`Failed to fetch model list (status ${response.status})`);
		}

		return response.json() as Promise<ApiModelListResponse>;
	}

	/**
	 * Fetch list of all models with detailed metadata
	 * For LibertAI, this returns the same as list() since there's no router mode
	 */
	static async listRouter(): Promise<ApiRouterModelsListResponse> {
		const baseUrl = getApiBaseUrl();
		const response = await fetch(`${baseUrl}/models`, {
			headers: getJsonHeaders()
		});

		if (!response.ok) {
			throw new Error(`Failed to fetch router models list (status ${response.status})`);
		}

		return response.json() as Promise<ApiRouterModelsListResponse>;
	}

	// ─────────────────────────────────────────────────────────────────────────────
	// Load/Unload (Not applicable for LibertAI - models are always available)
	// ─────────────────────────────────────────────────────────────────────────────

	/**
	 * Load a model - not needed for LibertAI, models are always available
	 * @param modelId - Model identifier to load
	 */
	static async load(modelId: string, _extraArgs?: string[]): Promise<ApiRouterModelsLoadResponse> {
		// LibertAI models are always loaded, just return success
		return {
			model: modelId,
			status: 'loaded'
		} as ApiRouterModelsLoadResponse;
	}

	/**
	 * Unload a model - not needed for LibertAI
	 * @param modelId - Model identifier to unload
	 */
	static async unload(modelId: string): Promise<ApiRouterModelsUnloadResponse> {
		// LibertAI models can't be unloaded, just return success
		return {
			model: modelId,
			status: 'unloaded'
		} as ApiRouterModelsUnloadResponse;
	}

	// ─────────────────────────────────────────────────────────────────────────────
	// Status
	// ─────────────────────────────────────────────────────────────────────────────

	/**
	 * Check if a model is loaded based on its metadata
	 * For LibertAI, all models are always "loaded"
	 */
	static isModelLoaded(model: ApiModelDataEntry): boolean {
		// For LibertAI, all available models are loaded
		if (model.status?.value !== undefined) {
			return model.status.value === ServerModelStatus.LOADED;
		}
		return true; // Default to loaded for LibertAI
	}

	/**
	 * Check if a model is currently loading
	 * For LibertAI, models are always ready
	 */
	static isModelLoading(model: ApiModelDataEntry): boolean {
		if (model.status?.value !== undefined) {
			return model.status.value === ServerModelStatus.LOADING;
		}
		return false; // LibertAI models don't have loading state
	}
}
