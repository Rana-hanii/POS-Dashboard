import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LucideAngularModule, LucideIconData, Sun, Moon, Monitor } from 'lucide-angular';

import { SettingsFacade } from '../../facade/settings.facade';
import { AppDensity, AppTheme } from '../../models/settings.model';

@Component({
  selector: 'app-appearance-settings',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './appearance-settings.html',
  styleUrls: ['./appearance-settings.css'],
})
export class AppearanceSettingsComponent {
  protected readonly facade = inject(SettingsFacade);

  protected readonly SunIcon    = Sun;
  protected readonly MoonIcon   = Moon;
  protected readonly SystemIcon = Monitor;

  protected readonly THEMES: { label: string; value: AppTheme; icon: LucideIconData }[] = [
    { label: 'Light',  value: 'light',  icon: Sun },
    { label: 'Dark',   value: 'dark',   icon: Moon },
    { label: 'System', value: 'system', icon: Monitor },
  ];

  protected readonly DENSITIES: { label: string; value: AppDensity; desc: string }[] = [
    { label: 'Comfortable', value: 'comfortable', desc: 'More spacing between elements' },
    { label: 'Compact',     value: 'compact',     desc: 'Condensed view for more content' },
  ];
}
