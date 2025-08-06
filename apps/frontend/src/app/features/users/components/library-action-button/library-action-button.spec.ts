import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LibraryActionButton } from './library-action-button';
import { MessageService } from 'primeng/api';
import { provideHttpClient } from '@angular/common/http';
import { TranslateModule } from '@ngx-translate/core';

describe('LibraryActionButton', () => {
  let component: LibraryActionButton;
  let fixture: ComponentFixture<LibraryActionButton>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LibraryActionButton, TranslateModule.forRoot()],
      providers: [MessageService, provideHttpClient()],
    }).compileComponents();

    fixture = TestBed.createComponent(LibraryActionButton);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
