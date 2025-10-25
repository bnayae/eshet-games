import { Server as SocketIOServer } from "socket.io";
import { Server as HTTPServer } from "http";
import { db } from "@/lib/db";
import { MultiplayerGameStatus } from "@prisma/client";

export type SocketServer = SocketIOServer;

export const initSocketServer = (httpServer: HTTPServer) => {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);

    // Join a multiplayer game room
    socket.on("join-game", async ({ roomCode, childProfileId }) => {
      try {
        const game = await db.multiplayerGame.findUnique({
          where: { roomCode },
          include: {
            participants: true,
            game: true,
          },
        });

        if (!game) {
          socket.emit("error", { message: "Game not found" });
          return;
        }

        if (game.status !== MultiplayerGameStatus.WAITING) {
          socket.emit("error", { message: "Game already started" });
          return;
        }

        if (game.participants.length >= game.maxPlayers) {
          socket.emit("error", { message: "Game is full" });
          return;
        }

        // Add participant
        await db.multiplayerParticipant.create({
          data: {
            multiplayerGameId: game.id,
            childProfileId,
          },
        });

        socket.join(roomCode);
        socket.emit("joined-game", { roomCode, game });

        // Notify other players
        socket.to(roomCode).emit("player-joined", { childProfileId });

        // Get updated participants
        const updatedGame = await db.multiplayerGame.findUnique({
          where: { roomCode },
          include: { participants: { include: { childProfile: true } } },
        });

        io.to(roomCode).emit("game-updated", updatedGame);
      } catch (error) {
        console.error("Error joining game:", error);
        socket.emit("error", { message: "Failed to join game" });
      }
    });

    // Player ready
    socket.on("player-ready", async ({ roomCode, childProfileId }) => {
      try {
        await db.multiplayerParticipant.updateMany({
          where: {
            multiplayerGame: { roomCode },
            childProfileId,
          },
          data: { isReady: true },
        });

        const game = await db.multiplayerGame.findUnique({
          where: { roomCode },
          include: { participants: true },
        });

        io.to(roomCode).emit("player-ready", { childProfileId });

        // Check if all players are ready
        if (game && game.participants.every(p => p.isReady)) {
          await db.multiplayerGame.update({
            where: { roomCode },
            data: {
              status: MultiplayerGameStatus.IN_PROGRESS,
              startedAt: new Date(),
            },
          });
          io.to(roomCode).emit("game-start");
        }
      } catch (error) {
        console.error("Error marking player ready:", error);
      }
    });

    // Game state update
    socket.on("game-state-update", async ({ roomCode, gameState }) => {
      socket.to(roomCode).emit("game-state-update", gameState);

      try {
        await db.multiplayerGame.update({
          where: { roomCode },
          data: { gameState },
        });
      } catch (error) {
        console.error("Error updating game state:", error);
      }
    });

    // Leave game
    socket.on("leave-game", async ({ roomCode, childProfileId }) => {
      try {
        await db.multiplayerParticipant.updateMany({
          where: {
            multiplayerGame: { roomCode },
            childProfileId,
          },
          data: { leftAt: new Date() },
        });

        socket.leave(roomCode);
        socket.to(roomCode).emit("player-left", { childProfileId });
      } catch (error) {
        console.error("Error leaving game:", error);
      }
    });

    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
    });
  });

  return io;
};
