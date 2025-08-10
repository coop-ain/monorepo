import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IAnnouncementLight } from '@shared/src/lib/interfaces/announcement/announcement-light.interface';
import { Tag } from '../tag/tag';

@Component({
  selector: 'app-announcement-card',
  imports: [CommonModule, Tag],
  templateUrl: './announcement-card.html',
  styleUrl: './announcement-card.scss',
})
export class AnnouncementCard {
  public announcement = input.required<IAnnouncementLight>();

  // Events
  public join = output<string>();
  public edit = output<string>();

  getStatusClass(): string {
    const status = this.announcement().status;
    return `status-${status.toLowerCase()}`;
  }

  getStatusText(): string {
    const status = this.announcement().status;
    const translations: Record<string, string> = {
      OPEN: 'Ouvert',
      FULL: 'Complet',
      CLOSED: 'Fermé',
      CANCELLED: 'Annulé',
    };
    return translations[status] || status;
  }

  getFormattedDate(): string {
    const sessionDate = this.announcement().sessionDate * 1000; // Convert from seconds to milliseconds
    const now = Date.now();
    const diff = sessionDate - now;

    // Si c'est dans moins d'une heure
    if (diff < 3600000 && diff > 0) {
      const minutes = Math.floor(diff / 60000);
      return `Dans ${minutes}min`;
    }

    // Si c'est aujourd'hui
    const today = new Date().toDateString();
    const sessionDateObj = new Date(sessionDate);
    if (sessionDateObj.toDateString() === today) {
      return sessionDateObj.toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit',
      });
    }

    // Sinon, date complète
    return sessionDateObj.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  getProgressPercentage(): number {
    const current = this.announcement().nbParticipants;
    const total = this.announcement().nbWantedPlayers;
    return Math.min((current / total) * 100, 100);
  }

  onJoin(): void {
    this.join.emit(this.announcement().id);
  }

  onEdit(): void {
    this.edit.emit(this.announcement().id);
  }
}
