import { ComponentFixture, TestBed } from '@angular/core/testing';
import { KpiCardComponent } from './kpi-card';
import type { KpiMetric } from '../../models/overview.model';

const MOCK_METRIC: KpiMetric = {
  id: 'revenue',
  label: 'Revenue',
  value: '$12,450',
  iconName: 'circle-dollar-sign',
  numericValue: 1_245_000,
  trend: { direction: 'up', label: '+12%', percent: 12 },
};

describe('KpiCardComponent', () => {
  let fixture: ComponentFixture<KpiCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [KpiCardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(KpiCardComponent);
  });

  it('should render skeleton when loading', () => {
    fixture.componentRef.setInput('loading', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.kpi-card--skeleton')).toBeTruthy();
  });

  it('should render metric label and value', () => {
    fixture.componentRef.setInput('metric', MOCK_METRIC);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Revenue');
    expect(el.textContent).toContain('$12,450');
  });
});
