import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NotificationItemComponent } from './notification-item';
import { Notification } from '../../models/notification.model';
import {
  LucideAngularModule,
  Info,
  AlertTriangle,
  PackageX,
  CheckCircle2,
  Cloud,
  FileCheck,
  Clock,
} from 'lucide-angular';

const makeNotif = (overrides: Partial<Notification> = {}): Notification => ({
  id:        'n1',
  title:     'Low Stock Alert',
  body:      'Wagyu Ribeye is running low.',
  type:      'warning',
  createdAt: new Date().toISOString(),
  read:      false,
  archived:  false,
  ...overrides,
});

describe('NotificationItemComponent', () => {
  let fixture: ComponentFixture<NotificationItemComponent>;
  let component: NotificationItemComponent;

  const setup = (notif: Notification) => {
    fixture = TestBed.createComponent(NotificationItemComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('notification', notif);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        NotificationItemComponent,
        LucideAngularModule.pick({
          Info, AlertTriangle, PackageX, CheckCircle2, Cloud, FileCheck, Clock,
        }),
      ],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    setup(makeNotif());
    expect(component).toBeTruthy();
  });

  it('should display the notification title', () => {
    setup(makeNotif({ title: 'Test Title' }));
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Test Title');
  });

  it('should display the notification body', () => {
    setup(makeNotif({ body: 'Test body text' }));
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Test body text');
  });

  it('should apply unread class when notification is unread', () => {
    setup(makeNotif({ read: false }));
    const item: HTMLElement = fixture.nativeElement.querySelector('.notif-card');
    expect(item?.classList.contains('notif-card--unread')).toBe(true);
  });

  it('should NOT apply unread class when notification is read', () => {
    setup(makeNotif({ read: true }));
    const item: HTMLElement = fixture.nativeElement.querySelector('.notif-card');
    expect(item?.classList.contains('notif-card--unread')).toBe(false);
  });

  it('should show unread badge when notification is unread', () => {
    setup(makeNotif({ read: false }));
    const badge = fixture.nativeElement.querySelector('.notif-card__unread');
    expect(badge).toBeTruthy();
  });

  it('should not show unread badge when notification is read', () => {
    setup(makeNotif({ read: true }));
    const badge = fixture.nativeElement.querySelector('.notif-card__unread');
    expect(badge).toBeFalsy();
  });

  it('should show action CTA when action fields are present', () => {
    setup(makeNotif({ actionLabel: 'View Inventory', actionRoute: '/inventory' }));
    const cta = fixture.nativeElement.querySelector('.notif-card__cta');
    expect(cta?.textContent?.trim()).toBe('View Inventory');
  });

  it('should always show dismiss button', () => {
    setup(makeNotif({ read: true }));
    const btn = fixture.nativeElement.querySelector('.notif-card__dismiss');
    expect(btn).toBeTruthy();
  });

  it('should emit dismiss with the notification id when dismiss is clicked', () => {
    const notif = makeNotif({ id: 'archive-id' });
    setup(notif);

    let emittedId: string | undefined;
    component.dismiss.subscribe((id: string) => (emittedId = id));

    const btn: HTMLButtonElement = fixture.nativeElement.querySelector('.notif-card__dismiss');
    btn.click();

    expect(emittedId).toBe('archive-id');
  });

  it('should display a time for recent notifications', () => {
    setup(makeNotif({ createdAt: new Date().toISOString() }));
    const time = fixture.nativeElement.querySelector('.notif-card__time');
    expect(time?.textContent?.trim().length).toBeGreaterThan(0);
  });
});
