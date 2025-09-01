import { inject, Injectable } from '@angular/core';
import { env } from '../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';
import { SwPush } from '@angular/service-worker';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly apiUrl = `${env.apiUrl}/notifications`;
  private readonly http = inject(HttpClient);
  private readonly swPush = inject(SwPush);
  public async requestNotificationPermission() {
    if (Notification.permission !== 'default') {
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      await this.getOrCreateSubscription();
    }
  }
  private async getOrCreateSubscription() {
    try {
      if (!this.swPush.isEnabled) {
        console.log('Service Worker pas activé');
        return;
      }
      const subscription = await this.swPush.requestSubscription({
        serverPublicKey: env.vapidPublicKey,
      });
      await this.subscribeToBackend(subscription);
    } catch (error) {
      console.error('Erreur lors de la récupération du subscription:', error);
    }
  }
  private async subscribeToBackend(subscription: PushSubscription) {
    try {
      const subscriptionData = {
        endpoint: subscription.endpoint,
        keys: {
          p256dh: subscription.toJSON().keys?.['p256dh'],
          auth: subscription.toJSON().keys?.['auth'],
        },
      };
      const response = await lastValueFrom(
        this.http.post(`${this.apiUrl}/subscribe`, subscriptionData)
      );
      console.log('✅ Réponse reçue:', response);
    } catch (error) {
      console.error('Erreur envoi backend:', error);
    }
  }
}
