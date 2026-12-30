export interface ApiError {
    timestamp: string;
    status: number;
    error: string;
    message: string;
    details: Record<string, unknown>;
}