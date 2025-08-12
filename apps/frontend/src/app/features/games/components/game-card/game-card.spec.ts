import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GameCard } from './game-card';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { IGameLight } from '@shared/src';
import { LanguageService } from '../../../../core/services/language.service';
import { MessageService } from 'primeng/api';

describe('GameCard', () => {
  let component: GameCard;
  let fixture: ComponentFixture<GameCard>;

  const mockGame: IGameLight = {
    id: 'gkgkkfgk',
    igdbId: 1,
    name: 'Test Game',
    coverUrl: 'test.jpg',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GameCard, TranslateModule.forRoot()],
      providers: [
        MessageService,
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
