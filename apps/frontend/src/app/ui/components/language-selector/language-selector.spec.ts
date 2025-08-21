import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LanguageSelector } from './language-selector';
import { LanguageService } from '../../../core/services/language.service';

describe('LanguageSelector', () => {
  let component: LanguageSelector;
  let fixture: ComponentFixture<LanguageSelector>;
  let mockLanguageService: any;

  beforeEach(async () => {
    mockLanguageService = {
      changeLanguage: jest.fn().mockResolvedValue(void 0),
      currentLanguage: jest.fn().mockReturnValue('fr'),
      availableLanguages: jest.fn().mockReturnValue([]),
      isLoading: jest.fn().mockReturnValue(false),
      getLanguageLabel: jest.fn(),
      translateText: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [LanguageSelector],
      providers: [{ provide: LanguageService, useValue: mockLanguageService }],
    }).compileComponents();

    fixture = TestBed.createComponent(LanguageSelector);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should inject LanguageService', () => {
    expect(component.languageService).toBeTruthy();
  });

  it('should call changeLanguage when selectLanguage is called', async () => {
    await component.selectLanguage('en');

    expect(mockLanguageService.changeLanguage).toHaveBeenCalledWith('en');
  });

  it('should return correct aria label for language', () => {
    mockLanguageService.getLanguageLabel.mockReturnValue('English');
    mockLanguageService.translateText.mockReturnValue('Language selected: English');

    const result = component.getLanguageAriaLabel('en');

    expect(mockLanguageService.getLanguageLabel).toHaveBeenCalledWith('en');
    expect(mockLanguageService.translateText).toHaveBeenCalledWith('language.selector.selected', {
      language: 'English',
    });
    expect(result).toBe('Language selected: English');
  });
});
