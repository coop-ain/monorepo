import { Component, inject } from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { AuthStore } from '../../stores/auth.store';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-discord-auth-button',
  imports: [CommonModule, NgOptimizedImage, TranslatePipe],
  templateUrl: './discord-auth-button.html',
  styleUrl: './discord-auth-button.scss',
})
export class DiscordAuthButton {
  private readonly authStore = inject(AuthStore);

  public loginWithDiscord() {
    this.authStore.loginWithDiscord();
  }
}
