import { config } from '$lib/stores/settings.svelte';

/**
 * ImageGenerationService - LibertAI Image Generation API
 * 
 * Handles image generation via LibertAI's OpenAI-compatible API.
 * Supports both automatic tool call handling and manual generation triggers.
 */

export interface ImageGenerationRequest {
	prompt: string;
	model?: string;
	width?: number;
	height?: number;
	steps?: number;
	seed?: number;
	removeBackground?: boolean;
}

export interface ImageGenerationResponse {
	success: boolean;
	imageBase64?: string;
	error?: string;
}

export class ImageGenerationService {
	/**
	 * Generate an image using LibertAI's image generation API
	 */
	static async generateImage(request: ImageGenerationRequest): Promise<ImageGenerationResponse> {
		const currentConfig = config();
		const apiKey = currentConfig.libertaiApiKey || currentConfig.apiKey;
		const baseUrl = (currentConfig.libertaiBaseUrl as string) || 'https://api.libertai.io/v1';
		
		if (!apiKey) {
			return {
				success: false,
				error: 'No API key configured. Please add your LibertAI API key in settings.'
			};
		}

		const model = request.model || (currentConfig.imageGenModel as string) || 'z-image-turbo';
		const width = request.width || (currentConfig.imageGenWidth as number) || 1024;
		const height = request.height || (currentConfig.imageGenHeight as number) || 1024;

		try {
			// Use OpenAI-compatible endpoint
			const response = await fetch(`${baseUrl}/images/generations`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					'Authorization': `Bearer ${apiKey}`
				},
				body: JSON.stringify({
					model,
					prompt: request.prompt,
					size: `${width}x${height}`,
					n: 1,
					response_format: 'b64_json',
					...(request.removeBackground && { remove_background: true })
				})
			});

			if (!response.ok) {
				const errorText = await response.text();
				let errorMessage = `Image generation failed (${response.status})`;
				try {
					const errorJson = JSON.parse(errorText);
					errorMessage = errorJson.error?.message || errorMessage;
				} catch {
					errorMessage = errorText || errorMessage;
				}
				return {
					success: false,
					error: errorMessage
				};
			}

			const data = await response.json();
			
			if (data.data && data.data[0] && data.data[0].b64_json) {
				return {
					success: true,
					imageBase64: data.data[0].b64_json
				};
			}

			return {
				success: false,
				error: 'Unexpected response format from image generation API'
			};
		} catch (error) {
			const errorMessage = error instanceof Error ? error.message : 'Unknown error';
			return {
				success: false,
				error: `Image generation failed: ${errorMessage}`
			};
		}
	}

	/**
	 * Generate an image using the SD WebUI compatible API (alternative endpoint)
	 */
	static async generateImageSdApi(request: ImageGenerationRequest): Promise<ImageGenerationResponse> {
		const currentConfig = config();
		const apiKey = currentConfig.libertaiApiKey || currentConfig.apiKey;
		const baseUrl = (currentConfig.libertaiBaseUrl as string)?.replace('/v1', '') || 'https://api.libertai.io';
		
		if (!apiKey) {
			return {
				success: false,
				error: 'No API key configured. Please add your LibertAI API key in settings.'
			};
		}

		const model = request.model || (currentConfig.imageGenModel as string) || 'z-image-turbo';
		const width = request.width || (currentConfig.imageGenWidth as number) || 1024;
		const height = request.height || (currentConfig.imageGenHeight as number) || 1024;
		const steps = request.steps || (currentConfig.imageGenSteps as number) || 9;

		try {
			const response = await fetch(`${baseUrl}/sdapi/v1/txt2img`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					'Authorization': `Bearer ${apiKey}`
				},
				body: JSON.stringify({
					model,
					prompt: request.prompt,
					width,
					height,
					steps,
					...(request.seed !== undefined && { seed: request.seed }),
					...(request.removeBackground && { remove_background: true })
				})
			});

			if (!response.ok) {
				const errorText = await response.text();
				return {
					success: false,
					error: `Image generation failed (${response.status}): ${errorText}`
				};
			}

			const data = await response.json();
			
			if (data.images && data.images[0]) {
				return {
					success: true,
					imageBase64: data.images[0]
				};
			}

			return {
				success: false,
				error: 'Unexpected response format from image generation API'
			};
		} catch (error) {
			const errorMessage = error instanceof Error ? error.message : 'Unknown error';
			return {
				success: false,
				error: `Image generation failed: ${errorMessage}`
			};
		}
	}

	/**
	 * Parse tool call arguments to extract image generation request
	 */
	static parseToolCallArguments(toolCall: { function?: { name?: string; arguments?: string } }): ImageGenerationRequest | null {
		if (!toolCall.function?.name?.toLowerCase().includes('generate_image') &&
		    !toolCall.function?.name?.toLowerCase().includes('image_gen') &&
		    !toolCall.function?.name?.toLowerCase().includes('create_image')) {
			return null;
		}

		try {
			const args = toolCall.function.arguments ? JSON.parse(toolCall.function.arguments) : {};
			
			// Support various parameter names
			const prompt = args.prompt || args.description || args.text || args.image_prompt || '';
			
			if (!prompt) {
				return null;
			}

			return {
				prompt,
				model: args.model,
				width: args.width,
				height: args.height,
				steps: args.steps,
				seed: args.seed,
				removeBackground: args.remove_background || args.removeBackground
			};
		} catch {
			return null;
		}
	}

	/**
	 * Check if a tool call is an image generation request
	 */
	static isImageGenerationToolCall(toolCall: { function?: { name?: string } }): boolean {
		const name = toolCall.function?.name?.toLowerCase() || '';
		return name.includes('generate_image') || 
		       name.includes('image_gen') || 
		       name.includes('create_image') ||
		       name.includes('gen_image');
	}
}
