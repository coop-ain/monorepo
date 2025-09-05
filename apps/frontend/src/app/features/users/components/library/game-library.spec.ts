import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GameLibrary } from './game-library';
import { TranslateModule } from '@ngx-translate/core';
import { provideHttpClient } from '@angular/common/http';
import { ConfirmationService, MessageService } from 'primeng/api';
import { SwPush } from '@angular/service-worker';

describe('GameLibrary', () => {
  let component: GameLibrary;
  let fixture: ComponentFixture<GameLibrary>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GameLibrary, TranslateModule.forRoot()],
      providers: [
        provideHttpClient(),
        MessageService,
        ConfirmationService,
        { provide: SwPush, useValue: {} },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(GameLibrary);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
