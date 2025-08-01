import { TestBed } from '@angular/core/testing';
import { LanguageSelector } from './language-selector';
import { LanguageService } from '../../../core/services/language.service';

describe('LanguageSelector', () => {
  let component: LanguageSelector;
  let mockLanguageService: any;

  beforeEach(async () => {
    // Mock simple du LanguageService
    mockLanguageService = {
      changeLanguage: jest.fn().mockResolvedValue(void 0),
      currentLanguage: jest.fn().mockReturnValue('fr'),
      availableLanguages: jest.fn().mockReturnValue([]),
      isLoading: jest.fn().mockReturnValue(false),
    };

    await TestBed.configureTestingModule({
      imports: [LanguageSelector],
      providers: [{ provide: LanguageService, useValue: mockLanguageService }],
    }).compileComponents();

    const fixture = TestBed.createComponent(LanguageSelector);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have dropdown closed by default', () => {
    expect(component.isDropdownOpen).toBe(false);
  });

  it('should toggle dropdown state', () => {
    expect(component.isDropdownOpen).toBe(false);

    component.toggleDropdown();
    expect(component.isDropdownOpen).toBe(true);

    component.toggleDropdown();
    expect(component.isDropdownOpen).toBe(false);
  });

  it('should close dropdown', () => {
    component.isDropdownOpen = true;

    component.closeDropdown();

    expect(component.isDropdownOpen).toBe(false);
  });

  it('should select language and close dropdown', async () => {
    component.isDropdownOpen = true;

    await component.selectLanguage('en');

    expect(mockLanguageService.changeLanguage).toHaveBeenCalledWith('en');
    expect(component.isDropdownOpen).toBe(false);
  });

  it('should inject LanguageService', () => {
    expect(component.languageService).toBeTruthy();
  });
});
