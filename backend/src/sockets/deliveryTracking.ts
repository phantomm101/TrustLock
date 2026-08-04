import type { Server } from "socket.io";

export function registerDeliveryTrackingSockets(io: Server): void {
  io.on("connection", (socket) => {
    socket.on("join-agreement", (agreementId: string) => {
      socket.join(`agreement:${agreementId}`);
    });

    socket.on("leave-agreement", (agreementId: string) => {
      socket.leave(`agreement:${agreementId}`);
    });
  });
}