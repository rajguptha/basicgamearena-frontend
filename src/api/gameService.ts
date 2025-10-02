import axios from "axios";

const API = axios.create({
  baseURL: "/api/v1",   // ← relative, so Vite can proxy
});

export async function createGame() {
  const { data } = await API.post("/game/create");
  return data as { gameId: number; playerToken: string; mark: "X" | "O"; status: string };
}

export async function joinGame(id: number) {
  const { data } = await API.post(`/game/${id}/join`);
  return data as { gameId: number; playerToken: string; mark: "X" | "O"; status: string };
}

export async function getGame(id: number) {
  const { data } = await API.get(`/game/${id}`);
  return data as { gameId: number; board: string; status: string; next: "X" | "O" };
}

export async function makeMove(id: number, token: string, pos: number) {
  const { data } = await API.post(`/game/${id}/move`, null, { params: { token, pos } });
  return data as { gameId: number; board: string; status: string; next: "X" | "O" };
}


/*
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8080/api/v1",   // backend, not frontend
});

export const createGame = () => api.post("/game/create");
export const joinGame = (id: number) => api.post(`/game/${id}/join`);
export const makeMove = (id: number, pos: number) => api.post(`/game/${id}/move`, { pos });
export const getGame = (id: number) => api.get(`/game/${id}`);
*/