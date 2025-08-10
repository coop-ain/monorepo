import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnouncementFilters } from './announcement-filters';

describe('AnnouncementFilters', () => {
  let component: AnnouncementFilters;
  let fixture: ComponentFixture<AnnouncementFilters>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AnnouncementFilters],
    }).compileComponents();

    fixture = TestBed.createComponent(AnnouncementFilters);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
