import { useState } from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
const ADDR = import.meta.env.VITE_CONTRACT_ADDRESS as `0x${string}`;
const ACCENT = "#14b8a6";
const ABI = [
  { name:"sendMsg", type:"function", stateMutability:"nonpayable", inputs:[{name:"recipient",type:"address"},{name:"content",type:"string"},{name:"isPrivate",type:"bool"}], outputs:[{type:"uint256"}] },
  { name:"getPublicMessage", type:"function", stateMutability:"view", inputs:[{name:"id",type:"uint256"}], outputs:[{name:"sender",type:"address"},{name:"content",type:"string"},{name:"sentAt",type:"uint256"}] },
  { name:"getInbox", type:"function", stateMutability:"view", inputs:[{name:"user",type:"address"}], outputs:[{type:"uint256[]"}] },
  { name:"getSent", type:"function", stateMutability:"view", inputs:[{name:"user",type:"address"}], outputs:[{type:"uint256[]"}] },
  { name:"totalMessages", type:"function", stateMutability:"view", inputs:[], outputs:[{type:"uint256"}] },
] as const;
const s: Record<string,React.CSSProperties> = {
  page:{minHeight:"100vh",background:"#080b14",color:"#e2e8f0",fontFamily:"Inter,sans-serif",padding:"24px"},
  header:{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:32},
  title:{fontSize:24,fontWeight:700,color:ACCENT},
  tabs:{display:"flex",gap:8,marginBottom:24},
  tab:(a:boolean)=>({padding:"8px 20px",borderRadius:8,border:"none",cursor:"pointer",background:a?ACCENT:"#1e2533",color:a?"#000":"#94a3b8",fontWeight:600}),
  card:{background:"#111827",borderRadius:12,padding:20,marginBottom:16,border:"1px solid #1e2533"},
  label:{display:"block",fontSize:13,color:"#94a3b8",marginBottom:6},
  input:{width:"100%",background:"#1e2533",border:"1px solid #374151",borderRadius:8,padding:"10px 14px",color:"#e2e8f0",fontSize:14,boxSizing:"border-box" as const,marginBottom:14},
  btn:{background:ACCENT,color:"#000",border:"none",borderRadius:8,padding:"10px 20px",fontWeight:700,cursor:"pointer",fontSize:14,marginRight:8},
};
function MsgCard({id,isPublic}:{id:bigint,isPublic:boolean}){
  const {data}=useReadContract({address:ADDR,abi:ABI,functionName:"getPublicMessage",args:[id],query:{enabled:isPublic}});
  if(!data||!isPublic)return <div style={s.card}><span style={{color:"#64748b",fontSize:13}}>🔒 Private message #{id.toString()}</span></div>;
  const [sender,content,sentAt]=data as [string,string,bigint];
  return(
    <div style={s.card}>
      <div style={{fontSize:12,color:ACCENT,marginBottom:4}}>{sender.slice(0,16)}...</div>
      <div style={{fontSize:14,marginBottom:8}}>{content}</div>
      <div style={{fontSize:12,color:"#64748b"}}>{new Date(Number(sentAt)*1000).toLocaleString()}</div>
    </div>
  );
}
export default function App(){
  const {isConnected,address}=useAccount();
  const [tab,setTab]=useState<"broadcast"|"inbox"|"send">("broadcast");
  const [form,setForm]=useState({to:"",content:"",isPrivate:false});
  const {writeContract,data:hash,isPending}=useWriteContract();
  const {isLoading:confirming}=useWaitForTransactionReceipt({hash});
  const {data:total}=useReadContract({address:ADDR,abi:ABI,functionName:"totalMessages"});
  const {data:inbox}=useReadContract({address:ADDR,abi:ABI,functionName:"getInbox",args:[address!],query:{enabled:!!address}});
  const allIds=total?Array.from({length:Number(total)},(_,i)=>BigInt(i)):[];
  return(
    <div style={s.page}>
      <div style={s.header}><div><div style={s.title}>📡 CipherRelay</div><div style={{fontSize:13,color:"#64748b"}}>On-chain message relay • {total?.toString()??0} messages</div></div><ConnectButton/></div>
      {!isConnected?<div style={{textAlign:"center",padding:60,color:"#64748b"}}>Connect wallet to send or read messages</div>:(
        <><div style={s.tabs}><button style={s.tab(tab==="broadcast")} onClick={()=>setTab("broadcast")}>Broadcast</button><button style={s.tab(tab==="inbox")} onClick={()=>setTab("inbox")}>Inbox</button><button style={s.tab(tab==="send")} onClick={()=>setTab("send")}>Send</button></div>
        {tab==="broadcast"&&<div>{allIds.length?[...allIds].reverse().map(id=><MsgCard key={id.toString()} id={id} isPublic={true}/>):<div style={{color:"#64748b",padding:20}}>No public messages</div>}</div>}
        {tab==="inbox"&&<div>{(inbox as bigint[])?.length?(inbox as bigint[]).reverse().map(id=><MsgCard key={id.toString()} id={id} isPublic={false}/>):<div style={{color:"#64748b",padding:20}}>Inbox empty</div>}</div>}
        {tab==="send"&&<div style={s.card}>
          <div style={{fontWeight:700,marginBottom:16}}>Send Message</div>
          <label style={s.label}>Recipient (leave empty to broadcast)</label><input style={s.input} value={form.to} onChange={e=>setForm({...form,to:e.target.value})} placeholder="0x... or leave empty"/>
          <label style={s.label}>Message</label><input style={s.input} value={form.content} onChange={e=>setForm({...form,content:e.target.value})} placeholder="Type your message..."/>
          <label style={{...s.label,display:"flex",alignItems:"center",gap:8,cursor:"pointer"}}>
            <input type="checkbox" checked={form.isPrivate} onChange={e=>setForm({...form,isPrivate:e.target.checked})}/> Private message
          </label>
          <button style={{...s.btn,marginTop:8,opacity:(isPending||confirming)?0.6:1}} onClick={()=>writeContract({address:ADDR,abi:ABI,functionName:"sendMsg",args:[(form.to||"0x0000000000000000000000000000000000000000") as `0x${string}`,form.content,form.isPrivate]})} disabled={isPending||confirming}>{isPending||confirming?"Sending...":"Send 📡"}</button>
        </div>}</>
      )}
    </div>
  );
}