import { UserDto } from './user.models';

export interface LoginRequest {
    email: string;
    password: string;
}

export interface LoginResponse {
    accessToken: string;
    refreshToken: string;
    tokenType: string;
    expiresIn: number;
    user: UserDto;
}

// Refresh Token
export interface RefreshTokenRequest {
    refreshToken: string;
}

export interface RefreshTokenResponse {
    accessToken: string;
    refreshToken: string;
    tokenType: string;
    expiresIn: number;
}

// Logout
export interface LogoutRequest {
    refreshToken: string;
}

export interface MessageResponse {
    message: string;
}

// Password Reset
export interface ForgotPasswordRequest {
    email: string;
}

export interface VerifyOtpRequest {
    email: string;
    otp: string;
}

export interface VerifyOtpResponse {
    tokenId: string; // UUID string
    message: string;
}

export interface ChangePasswordRequest {
    newPassword: string;
    confirmPassword: string;
}
