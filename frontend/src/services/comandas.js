import { API_URL } from "../config.js";
import { comandasHttp } from "./comandasHttp.js";
import { comandasLocal } from "./comandasLocal.js";

// Com VITE_API_URL definido usa o backend; sem ela, usa o localStorage.
export const comandasApi = API_URL ? comandasHttp : comandasLocal;
