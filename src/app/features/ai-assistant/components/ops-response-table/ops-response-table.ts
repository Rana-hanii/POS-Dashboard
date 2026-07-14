import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import type { OpsTableBlock } from '../../models/ai-ops-chat.model';

@Component({
  selector: 'app-ops-response-table',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="table-wrap">
      <h4 class="table-wrap__title">{{ block().title }}</h4>
      <div class="table-scroll" role="region" [attr.aria-label]="block().title">
        <table class="ops-table">
          <thead>
            <tr>
              @for (col of block().columns; track col.key) {
                <th scope="col">{{ col.label }}</th>
              }
            </tr>
          </thead>
          <tbody>
            @for (row of block().rows; track $index) {
              <tr>
                @for (col of block().columns; track col.key) {
                  <td>{{ row[col.key] }}</td>
                }
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styleUrl: './ops-response-table.css',
})
export class OpsResponseTableComponent {
  readonly block = input.required<OpsTableBlock>();
}
