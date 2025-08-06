import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LibraryActionButton } from './library-action-button';

describe('LibraryActionButton', () => {
  let component: LibraryActionButton;
  let fixture: ComponentFixture<LibraryActionButton>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LibraryActionButton],
    }).compileComponents();

    fixture = TestBed.createComponent(LibraryActionButton);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
