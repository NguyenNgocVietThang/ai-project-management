import {useState} from "react";
import {Alert} from "react-native";
import {useTranslation} from "react-i18next";
import {logout} from "../../src/api/client";
import {usePreferences} from "../../src/settings/context";
import type {Preferences} from "../../src/settings/model";
import {Action,Label,Screen} from "../../src/ui";
export default function Settings() {
  const {t} = useTranslation();
  const {theme,language,save} = usePreferences();
  const [error,setError] = useState("");
  const [loggingOut,setLoggingOut] = useState(false);
  async function signOut() {
    setLoggingOut(true);
    setError("");
    try {await logout();} catch {Alert.alert(t("shell.logoutError"));}
    finally {setLoggingOut(false);}
  }
  async function update(patch:Partial<Preferences>) {
    setError("");
    try {await save(patch);} catch {setError("saveError");}
  }
  return <Screen>
    <Label>{t("shell.language")}</Label>
    {(["vi","en"] as const).map(v=><Action key={v} title={v==="vi"?"Tiếng Việt":"English"} disabled={v===language} onPress={()=>update({language:v})}/>)}
    <Label>{t("shell.theme")}</Label>
    {(["system","light","dark"] as const).map(v=><Action key={v} title={t("shell."+v)} disabled={v===theme} onPress={()=>update({theme:v})}/>)}
    <Action title={t("shell.logout")} disabled={loggingOut} onPress={()=>void signOut()}/>
    {!!error && <Label>{t("shell."+error)}</Label>}
  </Screen>;
}
