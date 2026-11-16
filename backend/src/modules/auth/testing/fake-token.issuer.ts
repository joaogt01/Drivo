import { TokenIssuer, TokenPair } from '../application/ports/token.issuer';

export class FakeTokenIssuer implements TokenIssuer {
  async sign(_payload: { sub: string; pwdVer: number }): Promise<TokenPair> {
    return {
      accessToken: 'fake-access-token',
      refreshToken: 'fake-refresh-token',
    };
  }
}
