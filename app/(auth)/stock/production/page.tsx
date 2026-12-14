import {redirect} from 'next/navigation';
import {currentUser} from '@/lib/server/api';
import StockProductionPage from '@/components/stock/StockProductionPage';
export default async function Page(){
 const user=await currentUser();
 if(!user||!['owner','admin'].includes(user.role)||!user.permissions.includes('inventory:read'))redirect('/profile');
 return <StockProductionPage/>;
}
