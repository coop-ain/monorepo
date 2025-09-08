import { ComponentFixture, TestBed } from '@angular/core/testing';
import { App } from './app';
import { TranslateModule } from '@ngx-translate/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { SwPush, SwUpdate } from '@angular/service-worker';
import { WebSocketService } from '@frontend/src/app/core/services/websocket/websocket.service';

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let component: App;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App, TranslateModule.forRoot()],
      providers: [
        ConfirmationService,
        MessageService,
        {
          provide: WebSocketService,
          useValue: { connect: jest.fn(), disconnect: jest.fn() },
        },
        {
          provide: SwUpdate,
          useValue: {
            get isEnabled() {
              return true;
            },
            versionUpdates: { subscribe: jest.fn() },
          },
        },
        {
          provide: SwPush,
          useValue: {
            get isEnabled() {
              return true;
            },
            messages: { subscribe: jest.fn() },
            notificationClicks: { subscribe: jest.fn() },
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(App);
    component = fixture.componentInstance;
  });
  // =======================
  // PWA & lifecycle
  // =======================
  describe('PWA & lifecycle', () => {
    let websocketService: jest.Mocked<WebSocketService>;
    let swUpdate: jest.Mocked<SwUpdate>;
    let swPush: jest.Mocked<SwPush>;

    beforeEach(() => {
      websocketService = TestBed.inject(WebSocketService) as jest.Mocked<WebSocketService>;
      swUpdate = TestBed.inject(SwUpdate) as jest.Mocked<SwUpdate>;
      swPush = TestBed.inject(SwPush) as jest.Mocked<SwPush>;
    });

    it('should call connect on init', () => {
      component.ngOnInit();
      expect(websocketService.connect).toHaveBeenCalled();
    });

    it('should call disconnect on destroy', () => {
      component.ngOnDestroy();
      expect(websocketService.disconnect).toHaveBeenCalled();
    });

    it('should subscribe to SwUpdate.versionUpdates when enabled', () => {
      const spySubscribe = jest.fn();
      Object.defineProperty(swUpdate, 'isEnabled', { get: () => true });
      swUpdate.versionUpdates.subscribe = spySubscribe;
      component['setupPWA']();
      expect(spySubscribe).toHaveBeenCalled();
    });

    it('should not subscribe to SwUpdate.versionUpdates when disabled', () => {
      const spySubscribe = jest.fn();
      Object.defineProperty(swUpdate, 'isEnabled', { get: () => false });
      swUpdate.versionUpdates.subscribe = spySubscribe;
      component['setupPWA']();
      expect(spySubscribe).not.toHaveBeenCalled();
    });

    it('should subscribe to SwPush messages & clicks when enabled', () => {
      const messagesSubscribe = jest.fn();
      const clicksSubscribe = jest.fn();
      Object.defineProperty(swPush, 'isEnabled', { get: () => true });
      swPush.messages.subscribe = messagesSubscribe;
      swPush.notificationClicks.subscribe = clicksSubscribe;
      component['setupPWA']();
      expect(messagesSubscribe).toHaveBeenCalled();
      expect(clicksSubscribe).toHaveBeenCalled();
    });

    it('should not subscribe to SwPush when disabled', () => {
      const messagesSubscribe = jest.fn();
      const clicksSubscribe = jest.fn();
      Object.defineProperty(swPush, 'isEnabled', { get: () => false });
      swPush.messages.subscribe = messagesSubscribe;
      swPush.notificationClicks.subscribe = clicksSubscribe;
      component['setupPWA']();
      expect(messagesSubscribe).not.toHaveBeenCalled();
      expect(clicksSubscribe).not.toHaveBeenCalled();
    });
  });
});
