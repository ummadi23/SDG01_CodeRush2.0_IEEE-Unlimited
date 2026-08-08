import { describe, expect, it } from 'vitest';
import { coarsenSensingPoint, isPotentialPothole } from './passiveSensing';
describe('passive sensing safety', () => { it('requires a threshold', () => expect(isPotentialPothole(3.9)).toBe(false)); it('coarsens sensing location', () => expect(coarsenSensingPoint(17.385044, 78.486671)).toEqual({ publicLatitude: 17.385, publicLongitude: 78.487 })); });
