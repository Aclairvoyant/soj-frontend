import {ref,computed} from 'vue';
import type {JudgeNodeVO,TaskQueueStats} from '../../generated';
import {Service} from '../../generated/services/Service';
import {allNodes,data,number,useRefresh,type Metrics} from './distributed';
export function useDistributedSnapshot(interval=15000){
 const nodes=ref<JudgeNodeVO[]>([]),monitor=ref<Record<string,Metrics>>({}),stats=ref<Metrics>({}),queue=ref<TaskQueueStats>({}),alerts=ref<Metrics>({}),strategy=ref('');
 const samples=ref<{time:string;cpu:number;memory:number;disk:number;pending:number;running:number}[]>([]);
 const {loading,error,refresh}=useRefresh(async()=>{
  const [n,m,s,q,a,c]=await Promise.all([allNodes(),Service.getRealtimeMonitorDataUsingGet().then(data),Service.getMonitorStatsUsingGet().then(data),Service.getTaskQueueStatsUsingGet().then(data),Service.getAlertStatsUsingGet().then(data),Service.getConfigValueUsingGet('global.default.strategy').then(data)]);
  nodes.value=n;monitor.value=m.nodes||{};stats.value=s;queue.value=q;alerts.value=a;strategy.value=String(c||'');
  samples.value.push({time:new Date().toLocaleTimeString(),cpu:number(s.avgCpuUsage),memory:number(s.avgMemoryUsage),disk:number(s.avgDiskUsage),pending:number(q.pendingCount),running:number(q.runningCount)});if(samples.value.length>60)samples.value.shift();
 },interval);
 const online=computed(()=>nodes.value.filter(n=>n.status===1));
 const nodeCounts=computed(()=>Object.fromEntries(['离线','在线','异常','已禁用'].map((label,status)=>[label,nodes.value.filter(n=>n.status===status).length])));
 const taskCounts=computed(()=>({'排队':queue.value.pendingCount,'执行中':queue.value.runningCount,'已完成':queue.value.completedCount,'失败':queue.value.failedCount}));
 return {nodes,online,monitor,stats,queue,alerts,strategy,samples,nodeCounts,taskCounts,loading,error,refresh};
}
