import { gerarToken, lerToken } from './token';

describe('token', () => {
  it('lê de volta o usuário de um token válido', () => {
    const token = gerarToken({ id: 7, papel: 'DONO_HOTEL' });
    expect(lerToken(token)).toEqual({ id: 7, papel: 'DONO_HOTEL' });
  });

  it('recusa token com payload adulterado', () => {
    const [, assinatura] = gerarToken({ id: 7, papel: 'CLIENTE' }).split('.');
    const payloadFalso = Buffer.from(
      JSON.stringify({ id: 7, papel: 'ADMIN', exp: Date.now() + 60000 }),
    ).toString('base64url');
    expect(lerToken(`${payloadFalso}.${assinatura}`)).toBeNull();
  });

  it('recusa token expirado', () => {
    jest.useFakeTimers({ now: Date.now() });
    const token = gerarToken({ id: 1, papel: 'CLIENTE' });
    jest.setSystemTime(Date.now() + 8 * 24 * 60 * 60 * 1000);
    expect(lerToken(token)).toBeNull();
    jest.useRealTimers();
  });

  it('recusa lixo', () => {
    expect(lerToken('abc')).toBeNull();
    expect(lerToken('')).toBeNull();
  });
});
