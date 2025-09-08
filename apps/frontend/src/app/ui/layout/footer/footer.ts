import { Component, inject } from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { Button } from 'primeng/button';
import { TranslatePipe } from '@ngx-translate/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../../core/services/language.service';

@Component({
  selector: 'app-footer',
  imports: [CommonModule, Button, NgOptimizedImage, TranslatePipe, RouterLink],
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class Footer {
  public currentYear = new Date().getFullYear();
  protected readonly languageService = inject(LanguageService);

  public openDiscord(): void {
    window.open('https://discord.gg/rGqMG9Yach', '_blank', 'noopener,noreferrer');
  }
}
