import { Component, inject, OnInit, resource } from '@angular/core';
import { RouterModule } from '@angular/router';
import { env } from '../environments/environment';
import { firstValueFrom } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { LanguageSelector } from './ui/components/language-selector/language-selector';
import { LanguageService } from './core/services/language.service';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  imports: [RouterModule, LanguageSelector, TranslatePipe],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit {
  public readonly languageService = inject(LanguageService);
  protected title = "COOP'AIN";
  private readonly http = inject(HttpClient);
  protected readonly apiUrl = env.apiUrl;

  public ngOnInit(): void {
    console.log('App initialized with language:', this.languageService.currentLanguage());
  }

  public data = resource({
    loader: async () => {
      try {
        return await firstValueFrom(
          this.http.get(`${this.apiUrl}/test/text`, { responseType: 'text' })
        );
      } catch (error) {
        console.error('Failed to fetch data:', error);
        return 'Error loading data';
      }
    },
  });
}
