export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface TokenIssuer {
  sign(payload: { sub: string; pwdVer: number }): Promise<TokenPair>;
}
