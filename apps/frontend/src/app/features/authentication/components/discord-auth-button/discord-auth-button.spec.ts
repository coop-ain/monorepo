import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DiscordAuthButton } from './discord-auth-button';
import { provideHttpClient } from '@angular/common/http';
import { TranslateModule } from '@ngx-translate/core';
import { SwPush } from '@angular/service-worker';

describe('DiscordAuthButton', () => {
  let component: DiscordAuthButton;
  let fixture: ComponentFixture<DiscordAuthButton>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DiscordAuthButton, TranslateModule.forRoot()],
      providers: [provideHttpClient(), { provide: SwPush, useValue: {} }],
    }).compileComponents();

    fixture = TestBed.createComponent(DiscordAuthButton);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
