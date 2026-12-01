import { Redirect } from "expo-router";
import { useSignedIn } from "../src/api/client";
export default function Index() {
  return <Redirect href={useSignedIn() ? "/tasks" : "/login"}/>;
}
