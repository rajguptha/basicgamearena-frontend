import { useEffect, useMemo, useRef, useState } from "react";
import Square from "./Square";
import { createGame, joinGame, getGame, makeMove } from "../api/gameService";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";

type Status = "WAITING" | "IN_PROGRESS" | "X_WON" | "O_WON" | "DRAW";

export default function GameBoard() {
  const [gameId, setGameId] = useState<number | null>(null);
  const [token, setToken] = useState<string>("");
  const [mark, setMark] = useState<"X" | "O" | null>(null);
  const [board, setBoard] = useState<string>("         ");
  const [status, setStatus] = useState<Status>("WAITING");
  const [next, setNext] = useState<"X" | "O">("X");

  const stompRef = useRef<Client | null>(null);

  // Connect WebSocket when a game is set
  useEffect(() => {
    if (!gameId) return;

    const sock = new SockJS("http://localhost:8080/ws");
    const client = new Client({
      webSocketFactory: () => sock as any,
      reconnectDelay: 2000,
    });

    client.onConnect = () => {
      client.subscribe(`/topic/game.${gameId}`, (msg) => {
        const payload = JSON.parse(msg.body);
        setBoard(payload.board);
        setStatus(payload.status);
        setNext(payload.next);
      });
    };

    client.activate();
    stompRef.current = client;

    return () => client.deactivate();
  }, [gameId]);

  const rows = useMemo(() => [0, 1, 2].map((r) => [r * 3, r * 3 + 1, r * 3 + 2]), []);

  async function handleCreate() {
    const res = await createGame();
    setGameId(res.gameId);
    setToken(res.playerToken);
    setMark(res.mark);

    const g = await getGame(res.gameId);
    setBoard(g.board);
    setStatus(g.status as Status);
    setNext(g.next);
  }

  async function handleJoin() {
    if (!gameId) return;
    const res = await joinGame(gameId);
    setToken(res.playerToken);
    setMark(res.mark);

    const g = await getGame(gameId);
    setBoard(g.board);
    setStatus(g.status as Status);
    setNext(g.next);
  }

  async function refresh() {
    if (!gameId) return;
    const g = await getGame(gameId);
    setBoard(g.board);
    setStatus(g.status as Status);
    setNext(g.next);
  }

  async function play(pos: number) {
    if (status !== "IN_PROGRESS" || !gameId || !token) return;
    if (board[pos] !== " ") return; // ignore filled cells
    await makeMove(gameId, token, pos);
    // fallback refresh in case WS message is delayed
    await refresh();
  }

  return (
    <div className="max-w-md mx-auto p-6">
      <h1 className="text-2xl font-semibold mb-4">BasicGameArena — Tic-Tac-Toe</h1>

      <div className="flex gap-2 mb-3">
        <button onClick={handleCreate} className="px-3 py-2 rounded bg-blue-600 text-white">
          Create Game (X)
        </button>
        <button
          onClick={handleJoin}
          disabled={!gameId}
          className="px-3 py-2 rounded bg-green-600 text-white disabled:opacity-50"
        >
          Join as O
        </button>
        <button
          onClick={refresh}
          disabled={!gameId}
          className="px-3 py-2 rounded bg-gray-700 text-white disabled:opacity-50"
        >
          Refresh
        </button>
      </div>

      <div className="text-sm mb-2">
        <div>
          Game ID: <span className="font-mono">{gameId ?? "-"}</span>
        </div>
        <div>
          Your Mark: <b>{mark ?? "-"}</b>
        </div>
        <div>
          Status: <b>{status}</b> {status === "IN_PROGRESS" && <span>• Next: {next}</span>}
        </div>
        <div className="break-all">
          Token: <span className="font-mono">{token || "-"}</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1 mb-4">
        {rows.flat().map((i) => (
          <Square
            key={i}
            value={board[i] as any}
            onClick={() => play(i)}
            disabled={status !== "IN_PROGRESS" || (mark ?? "X") !== next}
          />
        ))}
      </div>

      <p className="text-xs text-gray-500">
        Tip: Click “Create Game”, copy the Game ID, open another browser/window to “Join as O”, and play from both.
      </p>
    </div>
  );
}
