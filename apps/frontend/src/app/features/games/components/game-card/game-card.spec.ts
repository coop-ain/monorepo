import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GameCard } from './game-card';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { LanguageService } from '../../../../core/services/language.service';
import { ConfirmationService, MessageService } from 'primeng/api';

describe('GameCard', () => {
  let component: GameCard;
  let fixture: ComponentFixture<GameCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GameCard, TranslateModule.forRoot()],
      providers: [
        MessageService,
        ConfirmationService,
        provideRouter([]),
        {
          provide: LanguageService,
          useValue: { current: 'fr' },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(GameCard);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
