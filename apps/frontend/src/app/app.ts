import { Component, resource } from '@angular/core';
import { RouterModule } from '@angular/router';
import { env } from '../environments/environment';

@Component({
  imports: [RouterModule],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected title = 'COOPAIN';
  private readonly apiUrl = env.apiUrl;
  public data = resource({
    loader: async () => {
      try {
        const result = await fetch(`${this.apiUrl}/test/text`);
        if (!result.ok) {
          throw new Error(`HTTP error! status: ${result.status}`);
        }
        return await result.text();
      } catch (error) {
        console.error('Failed to fetch data:', error);
        return 'Error loading data';
      }
    },
  });
}
