import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GameCard } from './game-card';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { IGameLight } from '@shared/src';
import { LanguageService } from '../../../../core/services/language.service';

describe('GameCard', () => {
  let component: GameCard;
  let fixture: ComponentFixture<GameCard>;

  const mockGame: IGameLight = {
    igdbId: 1,
    name: 'Test Game',
    coverUrl: 'test.jpg',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GameCard, TranslateModule.forRoot()],
      providers: [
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
  it('should emit game on favorite toggle', () => {
    const spy = jest.spyOn(component.toggleFavorite, 'emit');
    component.game = mockGame;

    const mockEvent = new Event('click');
    component.onToggleFavorite(mockEvent);

    expect(spy).toHaveBeenCalledWith(mockGame);
  });

  it('should not emit if game is null', () => {
    const spy = jest.spyOn(component.toggleFavorite, 'emit');
    component.game = null;

    const mockEvent = new Event('click');
    component.onToggleFavorite(mockEvent);

    expect(spy).not.toHaveBeenCalled();
  });
});
