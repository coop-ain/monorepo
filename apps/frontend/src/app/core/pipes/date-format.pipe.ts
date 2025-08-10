import { inject, Pipe, PipeTransform } from '@angular/core';
import { UtilsService } from '../services/utils.service';

@Pipe({
  name: 'dateFormat',
  standalone: true,
})
export class DateFormatPipe implements PipeTransform {
  private readonly utils = inject(UtilsService);

  /**
   * Pipe pour formater les dates selon la locale et le fuseau horaire de l'utilisateur.'
   * @param sessionDate - Le timestamp en secondes
   * @returns La date formatée selon les règles de l'application
   */
  public transform(sessionDate: number | null | undefined): string {
    if (!sessionDate) {
      return '';
    }

    const sessionDateMs = sessionDate * 1000;
    const sessionDateObj = new Date(sessionDateMs);
    const now = Date.now();
    const diff = sessionDateMs - now;

    // Si c'est dans moins d'une heure et que c'est dans le futur, on affiche les minutes restantes
    if (diff > 0 && diff < 3600000) {
      const minutes = Math.floor(diff / 60000);
      return this.utils.translate('announcement.card.time.in', { minutes: minutes.toString() });
    }

    const userLocale = navigator.language || 'fr-FR';
    const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const today = new Date().toDateString();

    // Si c'est aujourd'hui, afficher seulement l'heure
    if (sessionDateObj.toDateString() === today) {
      const time = sessionDateObj.toLocaleTimeString(userLocale, {
        timeZone: userTimeZone,
        hour: '2-digit',
        minute: '2-digit',
      });
      return this.utils.translate('announcement.card.time.today', { time });
    }

    // Sinon, afficher date et heure
    const date = sessionDateObj.toLocaleDateString(userLocale, {
      timeZone: userTimeZone,
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
    const time = sessionDateObj.toLocaleTimeString(userLocale, {
      timeZone: userTimeZone,
      hour: '2-digit',
      minute: '2-digit',
    });

    return this.utils.translate('announcement.card.time.date', { date, time });
  }
}
