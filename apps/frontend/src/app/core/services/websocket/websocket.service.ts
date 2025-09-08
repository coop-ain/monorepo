import { Injectable } from '@angular/core';
import { Socket } from 'socket.io-client';
import { createWebSocket } from './websocket.factory';

@Injectable({ providedIn: 'root' })
export class WebSocketService {
  private readonly socket: Socket;

  public constructor() {
    this.socket = createWebSocket('');
    this.connect();
    this.setupBaseEventListeners();
  }

  public connect() {
    if (!this.socket?.connected) {
      this.socket.connect();
    }
    return this.socket;
  }

  private setupBaseEventListeners(): void {
    this.socket.on('connect_error', error => {
      console.error('WebSocket connection error:', error);
    });
  }

  public getSocket() {
    return this.socket;
  }

  public forceReconnect(): void {
    if (!this.socket.connected) return;
    this.socket.disconnect();
    setTimeout(() => {
      this.socket.connect();
    }, 100);
  }

  public disconnect() {
    this.socket.disconnect();
  }
}
