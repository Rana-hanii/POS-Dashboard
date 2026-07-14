import { describe, it, expect } from 'vitest';

import { detectOpsIntent } from './ops-intent';

describe('detectOpsIntent', () => {
  it('should map delayed phrasing', () => {
    expect(detectOpsIntent('Which orders are delayed?')).toBe('delayed_orders');
  });

  it('should honor intent hints', () => {
    expect(detectOpsIntent('hello', 'kitchen_load')).toBe('kitchen_load');
  });

  it('should map revenue phrasing', () => {
    expect(detectOpsIntent("Show today's revenue")).toBe('revenue_today');
  });

  it('should fall back to general', () => {
    expect(detectOpsIntent('Tell me a joke')).toBe('general');
  });
});
