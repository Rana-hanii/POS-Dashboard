import { ChangeDetectionStrategy, Component, HostListener, OnInit, inject } from '@angular/core';
import { LucideAngularModule, Download, Eraser } from 'lucide-angular';

import { AiOpsChatFacade } from '../../facade/ai-ops-chat.facade';
import { OpsChatSidebarComponent } from '../../components/ops-chat-sidebar/ops-chat-sidebar';
import { OpsChatThreadComponent } from '../../components/ops-chat-thread/ops-chat-thread';
import { OpsChatComposerComponent } from '../../components/ops-chat-composer/ops-chat-composer';
import { ToastService } from '../../../../shared/ui/services/toast.service';

@Component({
  selector: 'app-ai-assistant-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    LucideAngularModule,
    OpsChatSidebarComponent,
    OpsChatThreadComponent,
    OpsChatComposerComponent,
  ],
  templateUrl: './ai-assistant-page.html',
  styleUrls: ['./ai-assistant-page.css'],
})
export class AiAssistantPageComponent implements OnInit {
  protected readonly facade = inject(AiOpsChatFacade);
  private readonly toast = inject(ToastService);

  protected readonly DownloadIcon = Download;
  protected readonly ClearIcon = Eraser;

  ngOnInit(): void {
    this.facade.initialize();
  }

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    if (this.facade.isBusy()) this.facade.cancel();
  }

  protected exportConversation(): void {
    const json = this.facade.exportConversation();
    if (!json) {
      this.toast.show('Nothing to export', 'Start a conversation first.', 'warning');
      return;
    }
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-ops-conversation-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    this.toast.show('Exported', 'Conversation downloaded as JSON.', 'success');
  }

  protected clearConversation(): void {
    this.facade.clearConversation();
    this.toast.show('Cleared', 'Active conversation messages cleared.', 'info');
  }
}
