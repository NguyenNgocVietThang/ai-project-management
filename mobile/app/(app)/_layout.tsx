import { Stack, useRouter } from "expo-router";
import { Pressable, ScrollView, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import { useColors } from "../../src/ui";
export default function AppLayout() {
  const {t} = useTranslation();
  const colors = useColors();
  const router = useRouter();
  const routes = ["tasks","notifications","worklogs","settings"] as const;
  return <>
    <Stack screenOptions={{headerStyle:{backgroundColor:colors.background},headerTintColor:colors.text}}>
      <Stack.Screen name="tasks/index" options={{title:t("shell.tasks")}}/>
      <Stack.Screen name="tasks/[id]" options={{title:t("shell.tasks")}}/>
      {routes.filter(r=>r !== "tasks").map(name=><Stack.Screen key={name} name={name} options={{title:t("shell."+name)}}/>)}
    </Stack>
    <SafeAreaView edges={["bottom"]} style={{backgroundColor:colors.background}}><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{flexGrow:1,justifyContent:"space-around"}}>
      {routes.map(route=><Pressable accessibilityRole="button" key={route} onPress={()=>router.navigate(`/${route}`)} style={{padding:12}}><Text style={{color:colors.accent,fontWeight:"600"}}>{t("shell."+route)}</Text></Pressable>)}
    </ScrollView></SafeAreaView>
  </>;
}
