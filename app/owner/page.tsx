import {redirect} from "next/navigation";import {currentUser} from "@/lib/server/api";import OwnerMobile from "@/components/owner/OwnerMobile";import {ownerToday} from "@/utils/ownerMobile";
export default async function OwnerPage(){const user=await currentUser();if(!user)redirect("/login?next=/owner");return <OwnerMobile ownerId={user.id} ownerName={user.name} initialToday={ownerToday()}/>;}
