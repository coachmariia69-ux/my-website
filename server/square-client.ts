import { SquareClient, SquareEnvironment, SquareError } from 'square';
import type { Service } from '@shared/schema';

interface CachedServicesData {
  services: Service[];
  timestamp: number;
  ttl: number;
}

// In-memory cache for Square catalog services
let catalogCache: CachedServicesData | null = null;
const CACHE_TTL_MS = 180000; // 3 minutes (180 seconds)

// Check if Square is configured
function isSquareConfigured(): boolean {
  return process.env.SQUARE_CONFIG_VALID === 'true';
}

// Initialize Square client conditionally
const client = isSquareConfigured() ? new SquareClient({
  token: process.env.SQUARE_ACCESS_TOKEN!,
  environment: process.env.SQUARE_ENVIRONMENT === 'production' 
    ? SquareEnvironment.Production 
    : SquareEnvironment.Sandbox
}) : null;

export const squareClient = client;

// Helper function to handle Square API errors
export function handleSquareError(error: unknown): string {
  if (error instanceof SquareError) {
    const errorMessage = error.message;
    console.error('Square API Error:', errorMessage);
    return errorMessage;
  }
  console.error('Unexpected error:', error);
  return 'An unexpected error occurred';
}

// Create a payment
export async function createSquarePayment(
  sourceId: string,
  amountMoney: { amount: bigint; currency: 'USD' | 'CAD' | 'EUR' | 'GBP' | 'JPY' | 'AUD' },
  idempotencyKey: string,
  orderInfo?: { 
    locationId: string;
    referenceId?: string;
    note?: string;
  }
) {
  if (!client) {
    return {
      success: false,
      error: 'Square integration not configured'
    };
  }
  
  try {
    const result = await client.payments.create({
      sourceId,
      idempotencyKey,
      amountMoney,
      locationId: process.env.SQUARE_LOCATION_ID!,
      note: orderInfo?.note,
      referenceId: orderInfo?.referenceId,
      autocomplete: true
    });

    return {
      success: true,
      payment: result.payment,
      receiptUrl: result.payment?.receiptUrl
    };
  } catch (error) {
    return {
      success: false,
      error: handleSquareError(error)
    };
  }
}



// Clear cache (for testing or forced refresh)
export function clearCatalogCache() {
  catalogCache = null;
}

// Check if cache is valid
function isCacheValid(cache: CachedServicesData | null): boolean {
  if (!cache) return false;
  return Date.now() - cache.timestamp < cache.ttl;
}

// Fetch services from Square Catalog with caching
export async function fetchSquareCatalogServices(useCache: boolean = true) {
  // Check if Square is configured
  if (!isSquareConfigured() || !client) {
    return {
      success: false,
      error: 'Square integration not configured',
      services: []
    };
  }

  // Check cache first
  if (useCache && catalogCache && isCacheValid(catalogCache)) {
    return {
      success: true,
      services: catalogCache.services
    };
  }

  try {
    const result = await client.catalog.list({
      types: 'ITEM'
    });

    if (!result.data || result.data.length === 0) {
      const emptyResult = {
        success: true,
        services: []
      };
      
      // Cache empty result too
      catalogCache = {
        services: [],
        timestamp: Date.now(),
        ttl: CACHE_TTL_MS
      };
      
      return emptyResult;
    }

    // Transform Square catalog items to our service format
    const services = result.data
      .filter((obj: any) => obj.type === 'ITEM' && obj.itemData)
      .flatMap((item: any) => {
        const itemData = item.itemData;
        const variations = itemData.variations || [];
        
        // Create a service for each variation (or one if no variations)
        if (variations.length === 0) {
          // Service without variations
          return [{
            id: item.id || '',
            squareId: item.id || '',
            variationId: null,
            source: 'square' as const,
            title: itemData.name || 'Unnamed Service',
            description: itemData.description || 'No description available',
            price: 0, // No variation means no price info
            duration: 60, // default to 60 minutes
            features: itemData.description?.split('.').filter((f: string) => f.trim()).slice(0, 3) || [
              'Professional guidance',
              'Personalized approach',
              'Confidential session'
            ],
            isPopular: false,
            isActive: true,
            createdAt: new Date()
          } as Service];
        }

        // Create a service for each variation
        return variations.map((variation: any) => {
          const variationData = variation.itemVariationData!;
          const priceInCents = variationData.priceMoney?.amount 
            ? Number(variationData.priceMoney.amount) 
            : 0;
          
          const variationName = variationData.name || '';
          const durationFromName = variationName.includes('90') ? 90 : 
                                  variationName.includes('60') || variationName.includes('hour') ? 60 : 
                                  variationName.includes('30') ? 30 : 60;

          return {
            id: variation.id || `${item.id}-${variation.id}`,
            squareId: item.id || '',
            variationId: variation.id || '',
            source: 'square' as const,
            title: variationName ? `${itemData.name} - ${variationName}` : (itemData.name || 'Unnamed Service'),
            description: itemData.description || 'No description available',
            price: priceInCents,
            duration: durationFromName,
            features: itemData.description?.split('.').filter((f: string) => f.trim()).slice(0, 3) || [
              'Professional guidance',
              'Personalized approach',
              'Confidential session'
            ],
            isPopular: false,
            isActive: true,
            createdAt: new Date()
          } as Service;
        });
      });

    // Cache the results
    catalogCache = {
      services,
      timestamp: Date.now(),
      ttl: CACHE_TTL_MS
    };

    return {
      success: true,
      services
    };
  } catch (error) {
    console.error('Error fetching Square catalog:', error);
    return {
      success: false,
      error: handleSquareError(error),
      services: []
    };
  }
}

// Get a single service by Square ID or variation ID from cache or API
export async function getSquareServiceById(serviceId: string): Promise<{ success: boolean; service?: Service; error?: string }> {
  try {
    // First try to get from cache
    const catalogResult = await fetchSquareCatalogServices(true);
    
    if (!catalogResult.success) {
      return {
        success: false,
        error: catalogResult.error
      };
    }

    // Look for service by ID, squareId, or variationId
    const service = catalogResult.services.find((s: Service) => 
      s.id === serviceId || 
      s.squareId === serviceId || 
      s.variationId === serviceId
    );

    if (!service) {
      return {
        success: false,
        error: 'Service not found'
      };
    }

    return {
      success: true,
      service
    };
  } catch (error) {
    return {
      success: false,
      error: handleSquareError(error)
    };
  }
}

// Create or retrieve a customer
export async function createOrRetrieveCustomer(
  email: string,
  givenName?: string,
  familyName?: string,
  phoneNumber?: string
) {
  try {
    // First, search for existing customer by email
    const searchQuery = {
      filter: {
        emailAddress: {
          exact: email
        }
      }
    };

    if (!client) {
      return {
        success: false,
        error: 'Square integration not configured'
      };
    }
    
    const searchResult = await client.customers.search({
      query: searchQuery
    });

    // If customer exists, return it
    if (searchResult.customers && searchResult.customers.length > 0) {
      return {
        success: true,
        customer: searchResult.customers[0],
        isNewCustomer: false
      };
    }

    // If customer doesn't exist, create a new one
    const createResult = await client.customers.create({
      emailAddress: email,
      givenName,
      familyName,
      phoneNumber
    });

    return {
      success: true,
      customer: createResult.customer,
      isNewCustomer: true
    };
  } catch (error) {
    return {
      success: false,
      error: handleSquareError(error)
    };
  }
}

