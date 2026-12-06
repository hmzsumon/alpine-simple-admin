import StationEditor from '@/components/stations/StationEditor';
export default function Page({params}:{params:{station:string}}){return <StationEditor key={params.station} id={params.station}/>;}
