import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnouncementFormDialogComponent } from './announcement-form-dialog.component';
import { provideHttpClient } from '@angular/common/http';
import { ConfirmationService, MessageService } from 'primeng/api';
import { TranslateModule } from '@ngx-translate/core';
import { IGame } from '@shared/src';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { SwPush } from '@angular/service-worker';

describe('CreateAnnouncementDialog', () => {
  let component: AnnouncementFormDialogComponent;
  let fixture: ComponentFixture<AnnouncementFormDialogComponent>;

  const mockGame: IGame = {
    id: 'test-game-id',
    igdbId: 1,
    name: 'Test Game',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AnnouncementFormDialogComponent, TranslateModule.forRoot()],
      providers: [
        provideHttpClient(),
        MessageService,
        ConfirmationService,
        provideNoopAnimations(),
        { provide: SwPush, useValue: {} },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AnnouncementFormDialogComponent);
    fixture.componentRef.setInput('game', mockGame);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
