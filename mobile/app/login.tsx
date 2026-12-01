import {useState} from "react";
import {useTranslation} from "react-i18next";
import {login} from "../src/api/client";
import {Action, Field, Label, Screen} from "../src/ui";
export default function Login() {
  const {t} = useTranslation();
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [busy,setBusy] = useState(false);
  const [failed,setFailed] = useState(false);
  async function submit() {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    try { await login(email.trim(),password); }
    catch { setFailed(true); }
    finally { setBusy(false); }
  }
  return <Screen>
    <Label>{t("shell.email")}</Label>
    <Field accessibilityLabel={t("shell.email")} value={email} onChangeText={setEmail} autoComplete="email" autoCapitalize="none" keyboardType="email-address" autoCorrect={false}/>
    <Label>{t("shell.password")}</Label>
    <Field accessibilityLabel={t("shell.password")} value={password} onChangeText={setPassword} autoComplete="current-password" secureTextEntry/>
    {failed && <Label>{t("shell.loginError")}</Label>}
    <Action title={t("shell.login")} onPress={submit} disabled={busy || !email.trim() || !password}/>
  </Screen>;
}
