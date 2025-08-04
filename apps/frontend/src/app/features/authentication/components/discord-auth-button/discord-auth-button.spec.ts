import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DiscordAuthButton } from './discord-auth-button';

describe('DiscordAuthButton', () => {
  let component: DiscordAuthButton;
  let fixture: ComponentFixture<DiscordAuthButton>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DiscordAuthButton],
    }).compileComponents();

    fixture = TestBed.createComponent(DiscordAuthButton);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
