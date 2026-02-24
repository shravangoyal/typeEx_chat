import { useSyncUser } from "../hooks/useSyncUser";

export default function Page() {
  useSyncUser();

  return <div>Chat App</div>;
}
