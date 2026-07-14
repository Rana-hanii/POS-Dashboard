import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  LucideAngularModule,
  Plus,
  Search,
  Pin,
  Trash2,
  Pencil,
  Star,
  MessageSquare,
} from 'lucide-angular';

import { AiOpsChatFacade } from '../../facade/ai-ops-chat.facade';
import type { OpsSuggestedPrompt } from '../../models/ai-ops-chat.model';

@Component({
  selector: 'app-ops-chat-sidebar',
  standalone: true,
  imports: [FormsModule, LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <aside class="sidebar" role="complementary" aria-label="Conversation history">
      <button type="button" class="sidebar__new" (click)="facade.newConversation()">
        <lucide-icon [img]="PlusIcon" [size]="16" aria-hidden="true" />
        New chat
      </button>

      <div class="sidebar__search">
        <lucide-icon [img]="SearchIcon" [size]="14" aria-hidden="true" />
        <input
          type="search"
          placeholder="Search conversations"
          [ngModel]="facade.searchQuery()"
          (ngModelChange)="facade.setSearchQuery($event)"
          aria-label="Search conversations"
        />
      </div>

      @if (facade.favorites().length) {
        <section class="sidebar__section">
          <h3 class="sidebar__heading">Favorite Questions</h3>
          <ul class="sidebar__list">
            @for (p of facade.favorites(); track p.id) {
              <li>
                <button type="button" class="sidebar__item" (click)="usePrompt(p)">
                  <lucide-icon [img]="StarIcon" [size]="13" aria-hidden="true" />
                  <span>{{ p.label }}</span>
                </button>
              </li>
            }
          </ul>
        </section>
      }

      @if (facade.pinnedConversations().length) {
        <section class="sidebar__section">
          <h3 class="sidebar__heading">Saved / Pinned</h3>
          <ul class="sidebar__list">
            @for (c of facade.pinnedConversations(); track c.id) {
              <li>
                <button
                  type="button"
                  class="sidebar__item"
                  [class.sidebar__item--active]="c.id === facade.activeConversationId()"
                  (click)="facade.selectConversation(c.id)"
                >
                  <lucide-icon [img]="PinIcon" [size]="13" aria-hidden="true" />
                  <span>{{ c.title }}</span>
                </button>
              </li>
            }
          </ul>
        </section>
      }

      <section class="sidebar__section">
        <h3 class="sidebar__heading">Conversation History</h3>
        <ul class="sidebar__list">
          @for (c of facade.filteredConversations(); track c.id) {
            <li class="sidebar__row">
              <button
                type="button"
                class="sidebar__item"
                [class.sidebar__item--active]="c.id === facade.activeConversationId()"
                (click)="facade.selectConversation(c.id)"
              >
                <lucide-icon [img]="MsgIcon" [size]="13" aria-hidden="true" />
                <span>{{ c.title }}</span>
              </button>
              <div class="sidebar__actions">
                <button type="button" class="icon" [attr.aria-label]="'Pin ' + c.title" (click)="facade.togglePin(c.id); $event.stopPropagation()">
                  <lucide-icon [img]="PinIcon" [size]="12" />
                </button>
                <button type="button" class="icon" [attr.aria-label]="'Rename ' + c.title" (click)="rename(c.id, c.title); $event.stopPropagation()">
                  <lucide-icon [img]="PencilIcon" [size]="12" />
                </button>
                <button type="button" class="icon" [attr.aria-label]="'Delete ' + c.title" (click)="facade.deleteConversation(c.id); $event.stopPropagation()">
                  <lucide-icon [img]="TrashIcon" [size]="12" />
                </button>
              </div>
            </li>
          } @empty {
            <li class="sidebar__empty">No conversations yet</li>
          }
        </ul>
      </section>

      <section class="sidebar__section">
        <h3 class="sidebar__heading">Suggested Prompts</h3>
        <ul class="sidebar__list">
          @for (p of facade.prompts(); track p.id) {
            <li class="sidebar__row">
              <button type="button" class="sidebar__item" (click)="usePrompt(p)">
                <span>{{ p.label }}</span>
              </button>
              <button
                type="button"
                class="icon"
                [attr.aria-label]="'Favorite ' + p.label"
                (click)="facade.toggleFavoritePrompt(p.id)"
              >
                <lucide-icon [img]="StarIcon" [size]="12" />
              </button>
            </li>
          }
        </ul>
      </section>
    </aside>
  `,
  styleUrl: './ops-chat-sidebar.css',
})
export class OpsChatSidebarComponent {
  protected readonly facade = inject(AiOpsChatFacade);

  protected readonly PlusIcon = Plus;
  protected readonly SearchIcon = Search;
  protected readonly PinIcon = Pin;
  protected readonly TrashIcon = Trash2;
  protected readonly PencilIcon = Pencil;
  protected readonly StarIcon = Star;
  protected readonly MsgIcon = MessageSquare;

  protected usePrompt(p: OpsSuggestedPrompt): void {
    this.facade.usePrompt(p);
  }

  protected rename(id: string, current: string): void {
    const next = window.prompt('Rename conversation', current);
    if (next?.trim()) this.facade.renameConversation(id, next.trim());
  }
}
