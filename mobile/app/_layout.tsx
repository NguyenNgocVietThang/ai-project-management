import { useState, useEffect, type PropsWithChildren } from "react";
import { ActivityIndicator, AppState } from "react-native";
import { Stack } from "expo-router";
import Constants from "expo-constants";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ApiConfigurationError, fetchConfig, restore, useSignedIn } from "../src/api/client";
import { PreferencesProvider } from "../src/settings/context";
import { readStartupConfig, startupGate } from "../src/settings/model";
import { Action, Label, Screen, useColors } from "../src/ui";

function Session({children}: PropsWithChildren) {
  const [client] = useState(() => new QueryClient());
  useEffect(() => {
    const sub = AppState.addEventListener("change", state => {
      if (state === "active") void client.invalidateQueries();
    });
    return () => { sub.remove(); client.clear(); };
  }, [client]);
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

function Startup() {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<"waking"|"failed"|"ready"|"maintenance"|"upgrade"|"configError">("waking");
  const [detail, setDetail] = useState("");
  const signedIn = useSignedIn();
  const {t} = useTranslation();
  const colors = useColors();
  useEffect(() => {
    let active = true;
    async function start() {
      try {
        const config = await readStartupConfig(fetchConfig, () => active);
        if (!active) return;
        const gate = startupGate(config, Constants.expoConfig?.version ?? "0.0.0");
        if (gate === "ready") await restore();
        if (active) {
          setDetail(config.maintenance_message ?? "");
          setState(gate);
        }
      } catch (error) {
        if (active) setState(error instanceof ApiConfigurationError ? "configError" : "failed");
      }
    }
    void start();
    return () => { active = false; };
  }, [attempt]);
  if (state !== "ready") return <Screen>
    {state === "waking" && <ActivityIndicator color={colors.accent}/>}
    <Label>{t("shell."+state)}</Label>
    {state === "maintenance" && !!detail && <Label>{detail}</Label>}
    {state !== "waking" && <Action title={t("shell.retry")} onPress={()=>{setState("waking");setAttempt(v=>v+1);}}/>}
  </Screen>;
  return <Session key={signedIn ? "member" : "guest"}><Stack screenOptions={{headerStyle:{backgroundColor:colors.background},headerTintColor:colors.text,contentStyle:{backgroundColor:colors.background}}}>
    <Stack.Screen name="index" options={{headerShown:false}}/>
    <Stack.Protected guard={!signedIn}><Stack.Screen name="login" options={{title:t("shell.login")}}/></Stack.Protected>
    <Stack.Protected guard={signedIn}><Stack.Screen name="(app)" options={{headerShown:false}}/></Stack.Protected>
  </Stack></Session>;
}
export default function RootLayout() {
  return <PreferencesProvider><Startup/></PreferencesProvider>;
}
