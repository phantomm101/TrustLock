import type { Server } from "socket.io";

let socketServer: Server | null = null;

export function setSocketServer(server: Server): void {
  socketServer = server;
}

export function emitAgreementEvent(agreementId: string, eventName: string, payload: unknown): void {
  socketServer?.to(`agreement:${agreementId}`).emit(eventName, payload);
}