import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { Contact } from '@frontend/src/app/features/legal/pages/contact/contact';

describe('Contact', () => {
  let component: Contact;
  let fixture: ComponentFixture<Contact>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Contact, TranslateModule.forRoot()],
      providers: [],
    }).compileComponents();

    fixture = TestBed.createComponent(Contact);
    component = fixture.componentInstance;
    fixture.detectChanges();

    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should open Discord link', () => {
    const openSpy = jest.spyOn(window, 'open').mockImplementation(() => null);

    component.openDiscord();

    expect(openSpy).toHaveBeenCalledWith(
      'https://discord.gg/coopain',
      '_blank',
      'noopener,noreferrer'
    );

    openSpy.mockRestore();
  });

  it('should open email client', () => {
    const hrefMock = jest.fn();
    Object.defineProperty(window, 'location', {
      value: { href: '', assign: hrefMock },
      writable: true,
    });

    component.openEmail();

    expect(window.location.href).toBe(
      "mailto:hilaire.sirika@hotmail.com?subject=COOP'AIN - Contact"
    );
  });
});
