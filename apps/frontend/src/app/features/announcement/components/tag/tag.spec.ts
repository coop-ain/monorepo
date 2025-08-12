import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Tag } from './tag';
import { TranslateModule } from '@ngx-translate/core';
import { AnnouncementTag } from '@shared/src';

describe('Tag', () => {
  let component: Tag;
  let fixture: ComponentFixture<Tag>;

  const mockTag = AnnouncementTag.CASUAL;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Tag, TranslateModule.forRoot()],
    }).compileComponents();

    fixture = TestBed.createComponent(Tag);
    fixture.componentRef.setInput('tag', mockTag);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should init with correct tag values', () => {
    fixture.componentRef.setInput('tag', mockTag);
    fixture.detectChanges();
    expect(component.icon()).toBe('sentiment_excited');
    expect(component.color()).toBe('green');
    expect(component.title()).toBe('announcement.tags.casual');
    expect(component.variant()).toBe('standard');
  });
  it('if input selected should have glowy variant', () => {
    fixture.componentRef.setInput('isSelected', true);
    fixture.detectChanges();
    expect(component.variant()).toBe('glowy');
  });

  it('if input selected class should be - glowy tag-color', () => {
    fixture.componentRef.setInput('isSelected', true);
    fixture.detectChanges();
    expect(component.computedClasses()).toBe('glowy tag-green');
  });

  it('if input not selected should have standard variant', () => {
    fixture.componentRef.setInput('isSelected', false);
    fixture.detectChanges();
    expect(component.variant()).toBe('standard');
  });

  it('if input not selected class should be - standard', () => {
    fixture.componentRef.setInput('isSelected', false);
    fixture.detectChanges();
    expect(component.computedClasses()).toBe('standard');
  });
});
