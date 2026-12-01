import type { PropsWithChildren } from "react";
import { Text, Pressable, ScrollView, TextInput, type TextInputProps } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { usePreferences } from "./settings/context";

export function useColors() {
  const {dark} = usePreferences();
  return dark ? {background:"#13191c", text:"#f0f5f4", border:"#869a98", accent:"#95e4d2", onAccent:"#092b24"} :
    {background:"#fbfcfa", text:"#182622", border:"#637671", accent:"#176453", onAccent:"#ffffff"};
}
export function Screen({children}: PropsWithChildren) {
  const c = useColors();
  return <SafeAreaView edges={["left","right","bottom"]} style={{flex:1, backgroundColor:c.background}}><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{padding:20, gap:12, flexGrow:1}}>{children}</ScrollView></SafeAreaView>;
}
export function Label({children}: PropsWithChildren) {
  const c = useColors();
  return <Text style={{color:c.text,fontSize:16,lineHeight:23}}>{children}</Text>;
}
export function Action({title,onPress,disabled=false}: {title:string;onPress:()=>void;disabled?:boolean}) {
  const c = useColors();
  return <Pressable accessibilityRole="button" accessibilityState={{disabled}} disabled={disabled} onPress={onPress} style={({pressed})=>({backgroundColor:c.accent,padding:12,borderRadius:8,opacity:disabled || pressed ? 0.6 : 1})}><Text style={{color:c.onAccent,fontSize:16,textAlign:"center",fontWeight:"600"}}>{title}</Text></Pressable>;
}
export function Field({style,...props}:TextInputProps) {
  const c=useColors();
  return <TextInput placeholderTextColor={c.border} {...props} style={[{color:c.text,borderColor:c.border,borderWidth:1,borderRadius:8,padding:12,fontSize:16},style]}/>;
}
