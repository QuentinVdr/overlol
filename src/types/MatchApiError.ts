/**
 * Custom error class for match API errors with HTTP status codes
 */
export class MatchApiError extends Error {
  constructor(
    message: string,
    public statusCode: number,
  ) {
    super(message);
    this.name = 'MatchApiError';
  }
}
