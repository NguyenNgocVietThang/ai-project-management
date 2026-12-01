import {useState} from "react";
import {useTranslation} from "react-i18next";
import {logout} from "../../src/api/client";
import {usePreferences} from "../../src/settings/context";
import type {Preferences} from "../../src/settings/model";
import {Action,Label,Screen} from "../../src/ui";
export default function Settings() {
  const {t} = useTranslation();
  const {theme,language,save} = usePreferences();
  const [error,setError] = useState("");
  async function update(patch:Partial<Preferences>) {
    setError("");
    try {await save(patch);} catch {setError("saveError");}
  }
  return <Screen>
    <Label>{t("shell.language")}</Label>
    {(["vi","en"] as const).map(v=><Action key={v} title={v==="vi"?"Tiếng Việt":"English"} disabled={v===language} onPress={()=>update({language:v})}/>)}
    <Label>{t("shell.theme")}</Label>
    {(["system","light","dark"] as const).map(v=><Action key={v} title={t("shell."+v)} disabled={v===theme} onPress={()=>update({theme:v})}/>)}
    <Action title={t("shell.logout")} onPress={()=>{setError("");void logout().catch(()=>setError("logoutError"));}}/>
    {!!error && <Label>{t("shell."+error)}</Label>}
  </Screen>;
}
