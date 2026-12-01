import type {Metadata,Viewport} from "next";
import {redirect} from "next/navigation";
import {currentUser} from "@/lib/server/api";
import {landingPath} from "@/config/access";
import "@/components/owner/owner-mobile.css";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Alpine Owner · ওভারভিউ",description:"Alpine Restaurant-এর বিক্রি, কাউন্টার ও পেমেন্টের ওনার ওভারভিউ",manifest:"/owner.webmanifest",appleWebApp:{capable:true,title:"Alpine Owner",statusBarStyle:"default"},icons:{icon:"/app-icons/owner/source.svg",apple:"/app-icons/owner/apple-touch-icon.png"},robots:{index:false,follow:false}};
export const viewport:Viewport={width:"device-width",initialScale:1,viewportFit:"cover",themeColor:"#163a67"};
export default async function OwnerLayout({children}:{children:React.ReactNode}){
 const user=await currentUser();if(!user)redirect("/login?next=/owner");
 if(user.role!=="owner"||!user.permissions.includes("reports:read")||!user.permissions.includes("cash:read"))redirect(landingPath(user));
 return children;
}
