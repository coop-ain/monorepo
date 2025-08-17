import { computed, inject, Injectable, signal } from '@angular/core';
import { env } from '../../../../environments/environment';
import { HttpClient, httpResource, HttpResourceRef } from '@angular/common/http';
import { catchError, finalize, firstValueFrom, map, of, tap } from 'rxjs';
import { IUser } from '@shared/src/lib/interfaces/user/user.interface';

@Injectable({ providedIn: 'root' })
export class AuthStore {
  public readonly isRefreshProcessing = signal<boolean>(false);
  public readonly isRefreshAlreadyProcessed = signal<boolean>(false);
  public readonly userResource: HttpResourceRef<IUser | null> = httpResource<IUser | null>(
    () => {
      if (this.isRefreshProcessing() || this.isRefreshAlreadyProcessed()) return;
      return { url: `${env.apiUrl}/users/@me` };
    },
    {
      defaultValue: null,
    }
  );
  public readonly user = computed(() => this.userResource.value());
  public readonly isAuthenticated = computed(() => !!this.user());
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${env.apiUrl}/auth`;

  public loginWithDiscord(): void {
    window.location.href = `${this.apiUrl}/discord`;
  }

  public logout(): Promise<void> {
    return firstValueFrom(
      this.http.post(`${this.apiUrl}/logout`, {}).pipe(
        catchError(() => of(null)),
        finalize(() => {
          this.userResource.set(null);
        }),
        map(() => void 0)
      )
    );
  }

  public async handleUnauthorized(): Promise<void> {
    return this.attemptRefresh();
  }

  private attemptRefresh(): Promise<void> {
    return firstValueFrom(
      this.http.post<IUser>(`${this.apiUrl}/refresh`, {}).pipe(
        tap(data => {
          this.userResource.set(data);
        }),
        catchError(error => {
          this.userResource.set(null);
          throw error;
        }),
        map(() => void 0)
      )
    );
  }
}
