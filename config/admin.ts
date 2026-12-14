/* ────────── imports ────────── */
import {
  BookOpen, Banknote, Settings2, Code2, Layers3, PackagePlus, Tags,

  LayoutDashboard,

  ShoppingBag,
  Table2,
  Wallet,
  Users,
  ShieldCheck,


  CircleHelp,
} from "lucide-react";
import type { Station } from "@/types";

/* ────────── navigation ────────── */
export const navigation = [
 {name:"Overview",href:"/dashboard",icon:LayoutDashboard},
 {name:"Sales",href:"/orders/new",icon:ShoppingBag},
 {name:"Production",href:"/stock/production",icon:PackagePlus},
 {name:"Sales Reports",href:"/reports",icon:BookOpen},
 {name:"Stock Reports",href:"/stock",icon:BookOpen},
 {name:"Station",href:"/stations",icon:Layers3},
 {name:"Categories",href:"/categories",icon:Tags},
 {name:"Menu",href:"/menu",icon:BookOpen},
 {name:"Order history",href:"/orders",icon:ShoppingBag},
 {name:"Kitchen orders",href:"/kitchen-orders",icon:ShoppingBag},
 {name:"Cash register",href:"/cash",icon:Banknote},{name:"Payment methods",href:"/payment-methods",icon:Wallet},
 {name:"Counter setup",href:"/cash-counters",icon:Settings2},
 {name:"Tables & floors",href:"/tables",icon:Table2},{name:"Staff & permissions",href:"/users",icon:Users},
 {name:"Cloud server control",href:"/server-control",icon:Settings2},
 {name:"Developer",href:"/developer",icon:Code2},
 {name:"My account",href:"/profile",icon:ShieldCheck},{name:"Guides",href:"/guide",icon:CircleHelp},{name:"User guide",href:"/guide/quick-start",icon:CircleHelp}
];

export type NavigationItem = (typeof navigation)[number];
export type SidebarSection = {name:string;icon:NavigationItem['icon'];children:NavigationItem[]};
const item=(name:string)=>navigation.find(row=>row.name===name)!;
export const sidebarNavigation: (NavigationItem|SidebarSection)[] = [
 item('Overview'),
 {name:'Orders',icon:ShoppingBag,children:[item('Sales'),item('Production')]},
 {name:'Reports',icon:BookOpen,children:[item('Sales Reports'),item('Stock Reports')]},
 item('Station'),item('Categories'),item('Menu'),
 {name:'More options',icon:Settings2,children:navigation.filter(row=>!['Overview','Sales','Production','Sales Reports','Stock Reports','Station','Categories','Menu','Order history'].includes(row.name))},
];
export function navigationForPath(pathname:string){
 if(pathname.startsWith('/menu/categories/'))return item('Categories');
 return [...navigation].sort((a,b)=>b.href.length-a.href.length).find(row=>pathname===row.href||pathname.startsWith(row.href+'/'));
}
export const navigationAliases:Record<string,string>={'Menu & categories':'Menu','Sales & category reports':'Sales Reports','Stock & daily closing':'Stock Reports',Orders:'Order history'};

/* ────────── kitchen stations ────────── */
export const stations: Station[] = ["Main Kitchen", "BBQ", "Drinks"];
export const storageKey = "alpine-admin-demo-v1";

/* ────────── page descriptions ────────── */
export const heading: Record<string, string> = {
 "Cash register":"Cash movements, cashier custody and daily reconciliation.","Sales Reports":"Employee sales, category details and order records.","Payment methods":"Cash, mobile banking and bank payment methods.",
  "Guides": "Learn each task with clear steps and worked examples.",
  "ক্রয় ও স্টোর": "ব্যাপারী, চাহিদা, বিল, Payment ও কাঁচামালের স্বতন্ত্র হিসাব।",
  Overview: "Your restaurant, at a glance.",
  "Order history": "Every order. One place.",
  Menu: "A menu made for every craving.",
  Categories: "Create categories and organise their menu items.",
  Production: "Add today's production to stock.",
  "Stock Reports": "From opening preparation to a balanced closing.",
  "Station": "Menu groups and Station sales.",
  "Tables & floors": "Make room for great moments.",
  "Kitchen & KOT": "Keep every kitchen in sync.",
  Expenses: "Know where every taka goes.",
  Printers: "The right ticket. The right kitchen.",
  "Staff & permissions": "The right access for every team member.",
  "My account": "Your profile and account security.",
};
