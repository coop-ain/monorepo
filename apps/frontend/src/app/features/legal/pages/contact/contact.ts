import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, TranslateModule, ButtonModule],
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
})
export class Contact {
  public openDiscord() {
    window.open('https://discord.gg/coopain', '_blank', 'noopener,noreferrer');
  }

  public openEmail() {
    window.location.href = "mailto:hilaire.sirika@hotmail.com?subject=COOP'AIN - Contact";
  }
}
