import { ChangeDetectionStrategy, Component } from '@angular/core';

import { KitchenStationCardComponent } from '../kitchen-station-card/kitchen-station-card';
import { ALL_STATION_IDS, KitchenStationId } from '../../models/kitchen.model';

@Component({
  selector: 'app-kitchen-station-grid',
  standalone: true,
  imports: [KitchenStationCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="station-grid" role="region" aria-label="Kitchen stations">
      @for (id of stationIds; track id) {
        <app-kitchen-station-card [stationId]="id" />
      }
    </div>
  `,
  styleUrl: './kitchen-station-grid.css',
})
export class KitchenStationGridComponent {
  protected readonly stationIds: readonly KitchenStationId[] = ALL_STATION_IDS;
}
