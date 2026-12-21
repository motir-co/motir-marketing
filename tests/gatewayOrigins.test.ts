import { describe, expect, it } from 'vitest'
import {
  GATEWAY_ORIGIN_ENV_VAR,
  GATEWAY_SITE_ORIGIN,
  MODEL_API_ORIGIN,
  MODEL_API_ORIGIN_ENV_VAR,
  MotirGatewayOriginError,
  parseGatewayOrigin,
} from '@/lib/gatewayOrigins'

/*
 * MOTIR-13064. `lib/gatewayOrigins.ts` calls `parseGatewayOrigin` at module
 * scope for each variable, so an unset or malformed value fails the build with
 * the variable's name. The parser is pure and takes the name, so one validator
 * is asserted for both.
 */
const VARIABLES = [GATEWAY_ORIGIN_ENV_VAR, MODEL_API_ORIGIN_ENV_VAR]

describe.each(VARIABLES)('parseGatewayOrigin for %s', (variable) => {
  it('throws a NAMED error when the value is unset', () => {
    expect(() => parseGatewayOrigin(variable, undefined)).toThrowError(
      MotirGatewayOriginError,
    )
    expect(() => parseGatewayOrigin(variable, undefined)).toThrowError(
      new RegExp(`${variable} is not set`),
    )
  })

  it('treats an empty or whitespace value as unset', () => {
    for (const blank of ['', '   ', '\n']) {
      expect(() => parseGatewayOrigin(variable, blank)).toThrowError(
        MotirGatewayOriginError,
      )
    }
  })

  it('names the variable in every message', () => {
    for (const value of [
      undefined,
      'not a url',
      'ftp://gateway.motir.co',
      'https://gateway.motir.co/x',
    ]) {
      expect(() => parseGatewayOrigin(variable, value)).toThrowError(
        new RegExp(variable),
      )
    }
  })

  it('rejects a value that is not a URL', () => {
    expect(() => parseGatewayOrigin(variable, 'gateway.motir.co')).toThrowError(
      /not a valid URL/,
    )
  })

  it('rejects a non-http(s) scheme', () => {
    expect(() =>
      parseGatewayOrigin(variable, 'ftp://gateway.motir.co'),
    ).toThrowError(/must be http or https/)
  })

  it('rejects a path, a query or a fragment', () => {
    for (const value of [
      'https://gateway.motir.co/v1',
      'https://gateway.motir.co/?a=1',
      'https://gateway.motir.co/#top',
    ]) {
      expect(() => parseGatewayOrigin(variable, value)).toThrowError(
        /bare origin/,
      )
    }
  })

  it('accepts a bare origin and strips a trailing slash', () => {
    expect(parseGatewayOrigin(variable, 'https://gateway.motir.co')).toBe(
      'https://gateway.motir.co',
    )
    expect(parseGatewayOrigin(variable, '  https://gateway.motir.co/  ')).toBe(
      'https://gateway.motir.co',
    )
  })

  it('accepts http for local development', () => {
    expect(parseGatewayOrigin(variable, 'http://localhost:3000')).toBe(
      'http://localhost:3000',
    )
  })
})

describe('the two exported origins', () => {
  it('each reads its own variable (the unit config sets distinct values)', () => {
    expect(GATEWAY_SITE_ORIGIN).toBe('https://gateway.test.motir.co')
    expect(MODEL_API_ORIGIN).toBe('https://model-api.test.motir.co')
  })

  it('each reports its own variable name when its value is bad', () => {
    expect(() => parseGatewayOrigin(GATEWAY_ORIGIN_ENV_VAR, '')).toThrowError(
      /PUBLIC_MOTIR_GATEWAY_ORIGIN/,
    )
    expect(() => parseGatewayOrigin(MODEL_API_ORIGIN_ENV_VAR, '')).toThrowError(
      /PUBLIC_MOTIR_MODEL_API_ORIGIN/,
    )
  })
})
