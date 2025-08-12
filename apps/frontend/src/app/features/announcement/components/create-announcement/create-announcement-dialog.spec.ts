import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CreateAnnouncementDialog } from './create-announcement-dialog';
import { provideHttpClient } from '@angular/common/http';
import { MessageService } from 'primeng/api';
import { TranslateModule } from '@ngx-translate/core';
import { IGame } from '@shared/src';
import { provideNoopAnimations } from '@angular/platform-browser/animations';

describe('CreateAnnouncementDialog', () => {
  let component: CreateAnnouncementDialog;
  let fixture: ComponentFixture<CreateAnnouncementDialog>;

  const mockGame: IGame = {
    id: 'test-game-id',
    igdbId: 1,
    name: 'Test Game',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateAnnouncementDialog, TranslateModule.forRoot()],
      providers: [provideHttpClient(), MessageService, provideNoopAnimations()],
    }).compileComponents();

    fixture = TestBed.createComponent(CreateAnnouncementDialog);
    fixture.componentRef.setInput('game', mockGame);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
