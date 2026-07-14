import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { KitchenFacade } from './kitchen.facade';
import { KitchenStore } from '../store/kitchen.store';
import { KitchenService } from '../services/kitchen.service';

describe('KitchenFacade', () => {
  let facade: KitchenFacade;
  let service: { initialize: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    service = { initialize: vi.fn() };

    TestBed.configureTestingModule({
      providers: [
        KitchenStore,
        { provide: KitchenService, useValue: service },
      ],
    });

    facade = TestBed.inject(KitchenFacade);
  });

  it('should expose store loading signal', () => {
    expect(facade.isLoading()).toBe(true);
  });

  it('initialize should delegate to KitchenService', () => {
    facade.initialize();
    expect(service.initialize).toHaveBeenCalledTimes(1);
  });
});
