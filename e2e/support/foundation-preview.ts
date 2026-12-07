import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Locator, Page } from '@playwright/test';

type PreviewShell = {
  input: {
    path: string;
    customPreviewApplicable: boolean;
    vendorCredentials: boolean;
    livePatientData: boolean;
  };
  expected: {
    heading: string;
    visitor: string;
    bookingAvailable: boolean;
    productionAccess: boolean;
    vendorQualifiedByPreview: boolean;
    keyboard: {
      tabOrderFromPageEntry: string[];
      visibleFocus: boolean;
      skipActivation: { key: string; focusedLandmark: 'main' };
      themeActivation: {
        key: string;
        themeBefore: string;
        themeAfter: string;
        pressedBefore: boolean;
        pressedAfter: boolean;
        focusAfter: string;
      };
    };
  };
};

type HealthCheck = {
  request: { method: string; path: string; headers: Record<string, string>; body: null };
  expectedResponse: { status: number; contentType: string; body: { status: string } };
  vendorDependency: boolean;
  livePatientData: boolean;
};

type PreviewSeed = {
  scenarios: { 'FAC-002': { previewShells: string[]; healthChecks: string[] } };
  previewShells: Record<string, PreviewShell>;
  healthChecks: Record<string, HealthCheck>;
};

const seed: PreviewSeed = JSON.parse(readFileSync(
  join(__dirname, '../fixtures/feat-000-foundation.seed.json'), 'utf8',
));
const scenarioRecords = seed.scenarios['FAC-002'];

export const previewShell = seed.previewShells[scenarioRecords.previewShells[0]];
export const healthCheck = seed.healthChecks[scenarioRecords.healthChecks[0]];

export async function openPreview(page: Page) {
  await page.goto(previewShell.input.path);
}

export function readFocusIndicator(control: Locator) {
  return control.evaluate(element => {
    const style = getComputedStyle(element);
    return {
      outline: style.outline,
      hasOutline: Number.parseFloat(style.outlineWidth) > 0
        && !['none', 'hidden'].includes(style.outlineStyle)
        && !['transparent', 'rgba(0, 0, 0, 0)'].includes(style.outlineColor),
      boxShadow: style.boxShadow,
    };
  });
}
