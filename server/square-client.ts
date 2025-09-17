import { SquareClient, SquareEnvironment, SquareError } from 'square';

// Initialize Square client
const client = new SquareClient({
  token: process.env.SQUARE_ACCESS_TOKEN!,
  environment: process.env.SQUARE_ENVIRONMENT === 'production' 
    ? SquareEnvironment.Production 
    : SquareEnvironment.Sandbox
});

export const squareClient = client;
export const paymentsApi = client.payments;
export const locationsApi = client.locations;
export const customersApi = client.customers;

// Helper function to handle Square API errors
export function handleSquareError(error: any): string {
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
  amountMoney: { amount: bigint; currency: string },
  idempotencyKey: string,
  orderInfo?: { 
    locationId: string;
    referenceId?: string;
    note?: string;
  }
) {
  try {
    const result = await paymentsApi.createPayment({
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

    const searchResult = await customersApi.searchCustomers({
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
    const createResult = await customersApi.createCustomer({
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