import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { App } from './app';
import { TranslateModule } from '@ngx-translate/core';
import { MessageService } from 'primeng/api';
import { SwPush, SwUpdate } from '@angular/service-worker';

describe('App', () => {
  let httpTestingController: HttpTestingController;
  let fixture: ComponentFixture<App>;
  let component: App;
  let messageService: jest.Mocked<MessageService>;

  beforeEach(async () => {
    const messageServiceMock = {
      clear: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [App, TranslateModule.forRoot()],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: MessageService, useValue: messageServiceMock },
        { provide: SwUpdate, useValue: {} },
        { provide: SwPush, useValue: {} },
      ],
    }).compileComponents();

    httpTestingController = TestBed.inject(HttpTestingController);
    messageService = TestBed.inject(MessageService) as jest.Mocked<MessageService>;
    fixture = TestBed.createComponent(App);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should create the app', () => {
    expect(component).toBeTruthy();
  });

  describe('onToastAction', () => {
    it('should call confirmCallback with response when callback exists', () => {
      const mockCallback = jest.fn();
      const message = {
        data: {
          confirmCallback: mockCallback,
        },
      };

      component.onToastAction(message, true);

      expect(mockCallback).toHaveBeenCalledWith(true);
      expect(messageService.clear).toHaveBeenCalledWith('confirm');
    });

    it('should call confirmCallback with false response', () => {
      const mockCallback = jest.fn();
      const message = {
        data: {
          confirmCallback: mockCallback,
        },
      };

      component.onToastAction(message, false);

      expect(mockCallback).toHaveBeenCalledWith(false);
      expect(messageService.clear).toHaveBeenCalledWith('confirm');
    });

    it('should not throw error when no confirmCallback exists', () => {
      const message = {
        data: {},
      };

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
});
