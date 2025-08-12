import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnouncementFilters } from './announcement-filters';
import { MessageService } from 'primeng/api';
import { TranslateModule } from '@ngx-translate/core';

describe('AnnouncementFilters', () => {
  let component: AnnouncementFilters;
  let fixture: ComponentFixture<AnnouncementFilters>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AnnouncementFilters, TranslateModule.forRoot()],
      providers: [MessageService],
    }).compileComponents();

    fixture = TestBed.createComponent(AnnouncementFilters);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
