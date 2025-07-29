import { Component, resource } from '@angular/core';
import { RouterModule } from '@angular/router';
import { env } from '@frontend/src/environments/environment';

@Component({
  imports: [RouterModule],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected title = 'Coopain';
  private readonly apiUrl = env.apiUrl;
  public data = resource({
    loader: async () => {
      const result = await fetch(`${this.apiUrl}/test/text`);
      return await result.text();
    },
  });
}
