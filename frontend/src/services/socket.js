import { io } from 'socket.io-client';

const URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
let _socket;

export function socket() {
  if (!_socket) {
    _socket = io(`${URL}/chat`, { transports: ['websocket'], autoConnect: true });
  }
  return _socket;
}
