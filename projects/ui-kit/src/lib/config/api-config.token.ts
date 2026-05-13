/**
 * Re-export API_CONFIG from @mutuelle/core to ensure single source of truth
 * This prevents "No provider found" errors when multiple modules use the same token
 */
export { API_CONFIG } from '@mutuelle/core';

/**
 * Configuration for API endpoints
 */
export interface ApiConfig {
    /**
     * Base URL for the API
     * Example: 'http://localhost:8888/utilisateur-service/api/v1'
     */
    apiUrl: string;
}
