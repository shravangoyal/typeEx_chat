import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import ChatClient from "../ChatClient";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await currentUser();
  if (!user) redirect("/sign-in");

  const { id } = await params;

  return <ChatClient conversationId={id} />;
}
