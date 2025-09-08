import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { LegalNotices } from '@frontend/src/app/features/legal/pages/legal-notices/legal-notices';

describe('LegalNotices', () => {
  let component: LegalNotices;
  let fixture: ComponentFixture<LegalNotices>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LegalNotices, TranslateModule.forRoot()],
      providers: [],
    }).compileComponents();

    fixture = TestBed.createComponent(LegalNotices);
    component = fixture.componentInstance;
    fixture.detectChanges();

    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
