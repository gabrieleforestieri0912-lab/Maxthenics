"use client";

import dynamic from "next/dynamic";

const load = () => import("../app/App");
const App = dynamic(load);
const ClientApp = dynamic(load, { ssr: false });

/** Le pagine pubbliche escono dal server gia' scritte, per chi cerca su Google; quelle personali no. */
export default function AppShell({ ssr = false }: { ssr?: boolean }) {
  return ssr ? <App /> : <ClientApp />;
}
