import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { Cookies } from '@frontend/src/app/features/legal/pages/cookies/cookies';

describe('Cookies', () => {
  let component: Cookies;
  let fixture: ComponentFixture<Cookies>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Cookies, TranslateModule.forRoot()],
      providers: [],
    }).compileComponents();

    fixture = TestBed.createComponent(Cookies);
    component = fixture.componentInstance;
    fixture.detectChanges();

    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
