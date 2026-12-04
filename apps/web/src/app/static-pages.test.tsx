import { render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import {
  ACCURACY,
  ACCURACY_BY_HORIZON,
  ACCURACY_HORIZONS,
  PROSPECTIVE_ACCURACY,
  PROSPECTIVE_BY_HORIZON,
  PROSPECTIVE_CRITERIA,
  PROSPECTIVE_HORIZONS,
  PROSPECTIVE_OPENED,
} from '@/content/arif-net';

/** The model the product runs (written by services/model-arifnet/tools/convert_from_arifnet.py). */
const SPEC = JSON.parse(
  readFileSync(
    // Vitest runs from apps/web.
    path.resolve(process.cwd(), '../../services/model-arifnet/model/arifnet-a0.json'),
    'utf8',
  ),
) as {
  horizons: number[];
  commodities: { id: string; code: string }[];
  validation: {
    overall: number;
    best_baseline: { model: string; relmae: number };
    by_commodity: Record<string, Record<string, number>>;
  };
};

/** The blind prospective test of the same model (summary of ARIF-Net results/prospektif). */
const PROSPECTIVE = JSON.parse(
  readFileSync(
    path.resolve(process.cwd(), '../../services/model-arifnet/model/prospective-v1.1.0.json'),
    'utf8',
  ),
) as {
  opened_utc: string;
  horizons: number[];
  overall: { arifnet: number; baselines: Record<string, number> };
  by_commodity: Record<string, Record<string, number | null>>;
  criteria: Record<string, { pass: boolean }>;
};

vi.mock('next/navigation', () => ({
  usePathname: () => '/arif-net',
  useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }),
}));

const fetchSpy = vi.spyOn(globalThis, 'fetch');

afterEach(() => {
  fetchSpy.mockClear();
});

describe('ARIF-Net accuracy data', () => {
  it('shows the validation results of ARIF-Net v1.1.0 (relMAE, folds F1-F2, 5 seeds)', () => {
    expect(ACCURACY.map((r) => [r.model, r.relMae])).toEqual([
      ['ARIF-Net (A0)', 0.85],
      ['BiLSTM', 0.863],
      ['Ridge', 0.874],
      ['Random forest', 0.88],
      ['LightGBM', 0.887],
      ['SVR', 0.897],
      ['Temporal fusion transformer', 0.899],
      ['GRU', 0.909],
      ['Persistence', 1],
    ]);
  });

  it('agrees with the model the product runs (arifnet-a0.json)', () => {
    expect(ACCURACY[0]?.relMae).toBe(Math.round(SPEC.validation.overall * 1000) / 1000);
    expect(SPEC.validation.best_baseline.model).toBe('bilstm');
    expect(ACCURACY[1]?.relMae).toBe(
      Math.round(SPEC.validation.best_baseline.relmae * 1000) / 1000,
    );
    expect([...ACCURACY_HORIZONS]).toEqual(SPEC.horizons);
    const ids = ['com_14', 'com_11', 'com_3'];
    ACCURACY_BY_HORIZON.forEach((row, i) => {
      const cells = SPEC.validation.by_commodity[ids[i] ?? ''] ?? {};
      expect(row.relMae, row.commodity).toEqual(SPEC.horizons.map((h) => cells[String(h)]));
    });
  });

  it('agrees with the prospective test summary (prospective-v1.1.0.json)', () => {
    const r3 = (v: number): number => Math.round(v * 1000) / 1000;
    expect(PROSPECTIVE.opened_utc.slice(0, 10)).toBe(PROSPECTIVE_OPENED);
    expect([...PROSPECTIVE_HORIZONS]).toEqual(PROSPECTIVE.horizons);
    const key: Record<string, string> = {
      'ARIF-Net (A0)': 'arifnet',
      ARIMA: 'arima',
      Persistence: 'persistence',
      'Temporal fusion transformer': 'tft',
      LSTM: 'lstm',
      SVR: 'svr',
      BiLSTM: 'bilstm',
    };
    const all: Record<string, number> = {
      arifnet: PROSPECTIVE.overall.arifnet,
      ...PROSPECTIVE.overall.baselines,
    };
    for (const row of PROSPECTIVE_ACCURACY) {
      expect(row.relMae, row.model).toBe(r3(all[key[row.model] ?? ''] ?? NaN));
    }
    // ARIF-Net is ranked first only because it is lowest of all 13 baselines (K-1).
    expect(Math.min(...Object.values(PROSPECTIVE.overall.baselines))).toBeGreaterThan(
      PROSPECTIVE.overall.arifnet,
    );
    const ids = ['com_14', 'com_11', 'com_3'];
    PROSPECTIVE_BY_HORIZON.forEach((row, i) => {
      const cells = PROSPECTIVE.by_commodity[ids[i] ?? ''] ?? {};
      expect(row.relMae, row.commodity).toEqual(PROSPECTIVE.horizons.map((h) => cells[String(h)]));
    });
    expect(PROSPECTIVE_CRITERIA.map((k) => [k.id, k.pass])).toEqual(
      Object.entries(PROSPECTIVE.criteria).map(([id, k]) => [id, k.pass]),
    );
  });
});

describe('static pages', () => {
  it('ARIF-Net shows the accuracy table with its source and the caveat, without calling the API', async () => {
    const { default: ArifNet } = await import('./arif-net/page');
    render(ArifNet());
    const table = screen.getByRole('table', { name: /model pembanding/i });
    expect(within(table).getByText('0,850')).toBeTruthy();
    expect(document.body.textContent).toContain('ARIF-Net v1.1.0');
    expect(document.body.textContent).toContain('0,013');
    const cells = screen.getByRole('table', { name: /per komoditas dan horizon/i });
    expect(within(cells).getAllByRole('row')).toHaveLength(4);
    expect(within(cells).getByText('0,674')).toBeTruthy();
    const prospective = screen.getByRole('table', { name: /^uji prospektif: relmae gabungan/i });
    expect(within(prospective).getByText('0,963')).toBeTruthy();
    const pcells = screen.getByRole('table', {
      name: /uji prospektif arif-net menurut komoditas/i,
    });
    expect(within(pcells).getAllByText('–')).toHaveLength(5);
    expect(document.body.textContent).toContain('K-5 gagal');
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('Keterbatasan lists the four kinds of limits', async () => {
    const { default: Keterbatasan } = await import('./arif-net/keterbatasan/page');
    render(Keterbatasan());
    for (const h of ['Data', 'Model', 'Cara membaca', 'Produk']) {
      expect(screen.getByRole('heading', { name: h })).toBeTruthy();
    }
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('Lainnya links to every secondary section', async () => {
    const { default: Lainnya } = await import('./lainnya/page');
    render(Lainnya());
    for (const name of [/Peringatan/, /Kenalan dengan ARIF-Net/, /Cakupan data/, /Edukasi/]) {
      expect(screen.getByRole('link', { name })).toBeTruthy();
    }
  });
});
