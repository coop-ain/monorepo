import { Injectable } from '@angular/core';
import { Socket } from 'socket.io-client';
import { createWebSocket } from './websocket.factory';

@Injectable()
export abstract class BaseWebSocketService {
  protected socket: Socket;

  protected constructor(namespace: string) {
    this.socket = createWebSocket(namespace);
  }

  public connect() {
    if (!this.socket?.connected) {
      this.socket.connect();
    }
    return this.socket;
  }
  public disconnect() {
    this.socket.disconnect();
  }
}
