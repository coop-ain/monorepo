import { ComponentFixture, TestBed } from '@angular/core/testing';
import { App } from './app';
import { TranslateModule } from '@ngx-translate/core';
import { MessageService } from 'primeng/api';
import { SwPush, SwUpdate } from '@angular/service-worker';
import { UserOnlineWebsocketService } from '@frontend/src/app/core/services/websocket/user-online-websocket.service';

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let component: App;
  let messageService: jest.Mocked<MessageService>;

  beforeEach(async () => {
    const messageServiceMock = { clear: jest.fn(), add: jest.fn() };

    await TestBed.configureTestingModule({
      imports: [App, TranslateModule.forRoot()],
      providers: [
        { provide: MessageService, useValue: messageServiceMock },
        {
          provide: UserOnlineWebsocketService,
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
    messageService = TestBed.inject(MessageService) as jest.Mocked<MessageService>;
  });

  // =======================
  // Tests onToastAction
  // =======================
  describe('onToastAction', () => {
    it('should call confirmCallback with response when callback exists', () => {
      const mockCallback = jest.fn();
      const message = { data: { confirmCallback: mockCallback } };
      component.onToastAction(message, true);
      expect(mockCallback).toHaveBeenCalledWith(true);
      expect(messageService.clear).toHaveBeenCalledWith('confirm');
    });

    it('should call confirmCallback with false response', () => {
      const mockCallback = jest.fn();
      const message = { data: { confirmCallback: mockCallback } };
      component.onToastAction(message, false);
      expect(mockCallback).toHaveBeenCalledWith(false);
      expect(messageService.clear).toHaveBeenCalledWith('confirm');
    });

    it('should not throw error when no confirmCallback exists', () => {
      const message = { data: {} };
      expect(() => component.onToastAction(message, true)).not.toThrow();
      expect(messageService.clear).toHaveBeenCalledWith('confirm');
    });

    it('should not throw error when no data exists', () => {
      const message = {};
      expect(() => component.onToastAction(message, true)).not.toThrow();
      expect(messageService.clear).toHaveBeenCalledWith('confirm');
    });

    it('should always clear confirm toast', () => {
      const message = { data: { confirmCallback: jest.fn() } };
      component.onToastAction(message, true);
      expect(messageService.clear).toHaveBeenCalledWith('confirm');
    });
  });

  // =======================
  // PWA & lifecycle
  // =======================
  describe('PWA & lifecycle', () => {
    let userOnlineService: jest.Mocked<UserOnlineWebsocketService>;
    let swUpdate: jest.Mocked<SwUpdate>;
    let swPush: jest.Mocked<SwPush>;

    beforeEach(() => {
      userOnlineService = TestBed.inject(
        UserOnlineWebsocketService
      ) as jest.Mocked<UserOnlineWebsocketService>;
      swUpdate = TestBed.inject(SwUpdate) as jest.Mocked<SwUpdate>;
      swPush = TestBed.inject(SwPush) as jest.Mocked<SwPush>;
    });

    it('should call connect on init', () => {
      component.ngOnInit();
      expect(userOnlineService.connect).toHaveBeenCalled();
    });

    it('should call disconnect on destroy', () => {
      component.ngOnDestroy();
      expect(userOnlineService.disconnect).toHaveBeenCalled();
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
