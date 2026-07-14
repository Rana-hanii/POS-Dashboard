import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { OverviewFacade } from './overview.facade';
import { OverviewStore } from '../store/overview.store';
import { OverviewService } from '../services/overview.service';

describe('OverviewFacade', () => {
  let facade: OverviewFacade;
  let service: { loadDashboard: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    service = { loadDashboard: vi.fn() };

    TestBed.configureTestingModule({
      providers: [
        OverviewStore,
        { provide: OverviewService, useValue: service },
      ],
    });

    facade = TestBed.inject(OverviewFacade);
  });

  it('should expose empty metrics initially', () => {
    expect(facade.metrics()).toEqual([]);
  });

  it('loadDashboard should delegate to OverviewService', () => {
    facade.loadDashboard();
    expect(service.loadDashboard).toHaveBeenCalledTimes(1);
  });
});
