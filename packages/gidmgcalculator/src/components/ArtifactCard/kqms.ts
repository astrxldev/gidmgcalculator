const SUBSTAT_BASE_VALUES: Record<number, Record<string, number>> = {
  5: {
    hp_: 4.96,
    hp: 253.94,
    atk_: 4.96,
    atk: 16.54,
    def_: 6.2,
    def: 19.68,
    em: 19.82,
    cRate_: 3.31,
    cDmg_: 6.62,
    er_: 5.51,
  },
  4: {
    hp_: 3.97,
    hp: 203.15,
    atk_: 3.97,
    atk: 13.23,
    def_: 4.96,
    def: 15.74,
    em: 15.86,
    cRate_: 2.65,
    cDmg_: 5.3,
    er_: 4.41,
  },
};

export function rollBase(rarity: number, type: string): number | undefined {
  return SUBSTAT_BASE_VALUES[rarity]?.[type];
}

export function rollCount(value: number, base: number | undefined) {
  return base && value > 0 ? Math.round(value / base) : 0;
}

export function parseRolls(input: string, base: number) {
  const match = input.trim().match(/^(\d+)(?:\s*[x\u00d7]\s*(\d+(?:\.\d+)?)%?)?$/i);
  if (!match) return undefined;
  const unit = Number(match[2] ?? base);
  const value = Number(match[1]) * unit;
  return unit > 0 && value <= 9999 ? Number(value.toFixed(2)) : undefined;
}
