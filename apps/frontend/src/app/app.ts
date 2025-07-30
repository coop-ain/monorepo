import { Component, inject, resource } from '@angular/core';
import { RouterModule } from '@angular/router';
import { env } from '../environments/environment';
import { firstValueFrom } from 'rxjs';
import { HttpClient } from '@angular/common/http';

@Component({
  imports: [RouterModule],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected title = 'COOPAIN';
  private readonly http = inject(HttpClient);
  protected readonly apiUrl = env.apiUrl;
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

  public throwTestError(): void {
    throw new Error('Sentry Test Error');
  }
}
