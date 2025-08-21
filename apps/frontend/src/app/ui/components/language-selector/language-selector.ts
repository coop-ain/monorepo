import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LanguageService } from '../../../core/services/language.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-language-selector',
  imports: [CommonModule, FormsModule],
  templateUrl: './language-selector.html',
  styleUrl: './language-selector.scss',
})
export class LanguageSelector {
  public readonly languageService = inject(LanguageService);

  public async selectLanguage(languageCode: string): Promise<void> {
    await this.languageService.changeLanguage(languageCode);
  }

  public getLanguageAriaLabel(code: string): string {
    const label = this.languageService.getLanguageLabel(code);
    return this.languageService.translateText('language.selector.selected', { language: label });
  }
}
