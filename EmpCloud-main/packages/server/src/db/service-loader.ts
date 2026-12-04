// =============================================================================
// Service Loader
// Dynamically loads MySQL or MongoDB versions of services based on DB_TYPE
// =============================================================================

import { getDBType } from "./connection.js";
import { logger } from "../utils/logger.js";

/**
 * Load a service dynamically based on database type
 * Usage:
 * ```
 * const { register, login } = await loadService('auth');
 * ```
 */
export async function loadService(serviceName: string): Promise<any> {
  const dbType = getDBType();
  
  try {
    if (dbType === "mongodb") {
      // Load MongoDB version
      const mongoModule = await import(`../services/${serviceName}/${serviceName}.service.mongo.js`);
      logger.debug(`Loaded MongoDB version of ${serviceName} service`);
      return mongoModule;
    } else {
      // Load MySQL version (default)
      const mysqlModule = await import(`../services/${serviceName}/${serviceName}.service.js`);
      logger.debug(`Loaded MySQL version of ${serviceName} service`);
      return mysqlModule;
    }
  } catch (error) {
    logger.error(`Failed to load ${serviceName} service`, {
      dbType,
      error: error instanceof Error ? error.message : String(error),
    });
    throw error;
  }
}

/**
 * Lazy-load a service (cached after first load)
 */
const serviceCache = new Map<string, any>();

export async function getService(serviceName: string): Promise<any> {
  if (serviceCache.has(serviceName)) {
    return serviceCache.get(serviceName);
  }

  const service = await loadService(serviceName);
  serviceCache.set(serviceName, service);
  return service;
}

/**
 * Clear service cache (useful for testing)
 */
export function clearServiceCache(): void {
  serviceCache.clear();
}
