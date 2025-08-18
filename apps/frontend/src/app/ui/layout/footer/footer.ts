import { Component } from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { Button } from 'primeng/button';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-footer',
  imports: [CommonModule, Button, NgOptimizedImage, TranslatePipe],
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class Footer {
  public currentYear = new Date().getFullYear();
  public openDiscord(): void {
    window.open('https://discord.gg/rGqMG9Yach', '_blank', 'noopener,noreferrer');
  }
}
