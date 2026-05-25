export interface AuthRequest {
  username: string;
  password: string;
}

export interface AuthResponse {
    token : string;
    message : string;
    username : string;
}

export interface ShortenRequest {
  username : string;
  originalUrl : string;
}

export interface ShortenResponse {
  originalUrl : string;
  shortCode : string;
  shortUrl : string;  
  accessCount : number;
  createdAt : Date;
}