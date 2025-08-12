import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Tag } from './tag';
import { TranslateModule } from '@ngx-translate/core';

describe('Tag', () => {
  let component: Tag;
  let fixture: ComponentFixture<Tag>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Tag, TranslateModule.forRoot()],
    }).compileComponents();

    fixture = TestBed.createComponent(Tag);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
