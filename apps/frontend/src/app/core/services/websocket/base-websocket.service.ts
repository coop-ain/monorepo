import { Injectable } from '@angular/core';
import { Socket } from 'socket.io-client';
import { createWebSocket } from './websocket.factory';

@Injectable()
export abstract class BaseWebSocketService {
  protected socket: Socket;
  private static sharedSocket: Socket | null = null;

  protected constructor(namespace: string) {
    if (namespace === '' && BaseWebSocketService.sharedSocket) {
      this.socket = BaseWebSocketService.sharedSocket;
    } else {
      this.socket = createWebSocket(namespace);
      if (namespace === '') {
        BaseWebSocketService.sharedSocket = this.socket;
      }
    }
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
